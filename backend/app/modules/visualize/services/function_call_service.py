import json
from typing import List, Literal
from app.modules.visualize.models import Chart, ColumnStats
from app.extensions import db, client, deployment
from app.modules.visualize.entities import ChartData, ChartMetric, ChartObject, ChartTitleObject, EChartData, FilterOption, SeriesItem
from app.utils.dataset_utils import get_chart_query_data, get_dataset_file_path
from app.models.dataset import Dataset
import duckdb

class FunctionCallService:
    ChartTypeLiteral = Literal["bar", "line", "pie", "scatter"]
    aggregationLiteral = Literal["sum", "avg", "count", "min", "max"]

    def __init__(self, dataset_id: int, chart: Chart=None):
        self.dataset_id = dataset_id
        self.chart = chart


    def create_chart(self, chart_type: ChartTypeLiteral,
        aggregation: aggregationLiteral, metrics: str, columns: str, title: str) -> dict:
        """
        Create a chart based on the provided parameters.

        Args:
            chart_type: The type of chart to create. One of "bar", "line", "pie", or "scatter".
            aggregation: The aggregation method to use. One of "sum", "avg", "count", "min", or "max".
            metrics: The metric to visualize.
            columns: The column(s) to use for the chart.
            dataset_id: The ID of the dataset to use.
            title: The title of the chart.

        Returns:
            EChartData: The generated chart data.
        """
        if not aggregation:
            aggregation = "count"

        metric = ChartMetric(label=metrics, value=metrics, aggregation=aggregation, chart_type=chart_type, name=f'{aggregation}({metrics})')
        # create a new chartData
        chart_data = ChartData(dataset_id=self.dataset_id, columns=[columns], metrics=[metric], filters=None, version=None)
        chart_item = get_chart_query_data(chart_data, limit=10)
        
        
        echart = EChartData()
        if chart_item:
            echart.categories= chart_item['labels'][0]['values']
            # can you create a series for each of columns in the chart_item['data']
            series =[]
            for column in chart_item['data']:
                series_item = SeriesItem()
                series_item.name = column['column_name']
                series_item.data = column['values']
                series_item.type = chart_type

                series.append(series_item)
            echart.series = series

            chart_title = ChartTitleObject(text=title)
            chart_object = ChartObject(title=chart_title)
            # chart_object.title = ChartTitleObject(text=title)
            echart.chartObject = chart_object

        chart = Chart(name=title, dataset_id=self.dataset_id, data=echart.to_dict())
        chart.dimensions = [columns]
        # convert the chart metrics to dict
        chart.metrics = [metric.to_dict() for metric in [metric]]
        chart.chart_type = [chart_type]

        return {'output': chart.to_dict(), 'tool': 'create_chart', "content_type": "chart"}

    def change_chart_type(self, chart: EChartData, new_type: ChartTypeLiteral, series: int=0) -> EChartData:
        """
        Change the type of the specified series in the chart.
        This function modifies the chart data to change the type of a specific series.
        Args:
            chart: The chart data object to modify.
            new_type: The new chart type to set (e.g., "bar", "line", "pie", "scatter").
            series: The index of the series to change (default is 0).

        Returns:
            EChartData: The updated chart data with the modified series type.
        """
        chart.series[series].type = new_type
        return {'output': chart.to_dict(), 'tool': 'change_chart_type', 'content_type': 'chart'}


    # create a generic tool for customizing chart options

    def add_chart_filter(self, filters: List[FilterOption]) -> dict:
        """
        Add a filter to the specified chart.

        Args:
            chart: The chart data object to modify.
            filters: A list of filter objects to apply. Each filter should be a dictionary with keys such as 'column', 'operator', and 'value'.
                Example: [{"column": "Country", "operator": "=", "value": "Japan"}]

        Returns:
            EChartData: The updated chart data with the new filter.
        """

        return {"output": filters, "tool": "add_chart_filter"}

        metrics = chart['metrics']
        # convert metrics to ChartMetric objects
        metrics = [ChartMetric(**metric) for metric in metrics]

        chart_data = ChartData(dataset_id=chart['dataset_id'], columns=chart['dimensions'], metrics=metrics, filters=filters, version=None)
        chart_item = get_chart_query_data(chart_data, limit=10)
        print(f"Chart item: {chart_item}")
        chart.filters = [filter.to_dict() for filter in filters]
        return {'result': chart_item, 'tool': 'add_chart_filter'}

    def generic_llm_answer(self, question: str) -> dict:
        """
        Use this to answer general questions that no other tool can handle.
        Args:
            question: The question to ask the model.
        """

        return {"output": 'response', "tool": "generic_llm_answer", "content_type": "text"}



    def query_dataset(self, query: str) -> dict:
        """
        Query the dataset using DuckDB SQL.
        
        Args:
            query: A SQL query string (e.g. 'SELECT AVG(sales) FROM df').
        """

        return {
            "output": query,
            "tool": "query_dataset"
        }

    def describe_chart(self) -> dict:
        """
        Generate a description for the specified chart.

        Args:
            chart: The chart object to describe.

        Returns:
            dict: A dictionary containing the chart description.
        """

        categories = self.chart.data['categories']
        # get the series of the chart
        series = self.chart.data['series']

        question = f"I have a chart with the following categories: {categories} and series: {series}. Can you describe it?"

        response = client.chat.completions.create(
                    messages=[
                        {
                            "role": "system",
                            "content": "You are an AI system that provides insight into datasets and describes charts.",
                        },
                        {
                            "role": "user",
                            "content": question,
                        }
                    ],
                    max_tokens=4096,
                    temperature=1.0,
                    top_p=1.0,
                    model=deployment
                )

        response = response.choices[0].message.content

        return {"output": response, "tool": "describe_chart", "content_type": "text"}


    def describe_dataset(self) -> dict:
        """
        Generate a description and insights for the specified dataset.

        Args:
            dataset_id: The ID of the dataset to describe.

        Returns:
            dict: A dictionary containing the dataset description.
        """
        n_samples = 5
        dataset = db.session.query(Dataset).filter_by(id=self.dataset_id).first()

        column_stats = db.session.query(ColumnStats).filter_by(table_id=self.dataset_id).all()
        file_path = get_dataset_file_path(self.dataset_id)

        con = duckdb.connect(database=':memory:')
        con.execute(f"CREATE TABLE t AS SELECT * FROM read_parquet('{file_path}')")
        table = "t"

        # Get row/column count
        n_rows = con.execute(f"SELECT COUNT(*) FROM {table}").fetchone()[0]
        n_cols = con.execute(f"SELECT COUNT(*) FROM pragma_table_info('{table}')").fetchone()[0]

        summary = {
            "n_rows": int(n_rows),
            "n_columns": int(n_cols),
            "columns": [],
            "sample_rows": con.execute(f"SELECT * FROM {table} LIMIT {n_samples}").fetchdf().to_dict(orient="records"),
            "description": dataset.description
        }
        # Get schema
        schema = con.execute(f"PRAGMA table_info({table})").fetchall()
        
        for _, colname, dtype, _, _, _ in schema:
            # Missing values
            #n_missing = con.execute(f"SELECT COUNT(*) FROM {table} WHERE {colname} IS NULL").fetchone()[0]
            
            # Unique values
            #nunique = con.execute(f"SELECT COUNT(DISTINCT {colname}) FROM {table}").fetchone()[0]
            
            # Example values
            examples = con.execute(
                f"SELECT DISTINCT {colname} FROM {table} WHERE {colname} IS NOT NULL LIMIT 5"
            ).fetchall()
            examples = [e[0] for e in examples]
            
            col_info = {
                "name": colname,
                "dtype": dtype,
                #"n_missing": int(n_missing),
                #"unique_values": int(nunique),
                "example_values": examples
            }

            # get the columnstats for the table
            col_stats = next((cs for cs in column_stats if cs.column_name == colname), None)
            if col_stats:
                #add all values in col_stats to col_info
                col_info.update({
                    "semantic_type": col_stats.data_type,
                    "unique_values": col_stats.distinct_count,
                    "missing_values": int(col_stats.null_count),
                    "min": col_stats.min,
                    "max": col_stats.max,
                    "mean": col_stats.mean,
                    "median": col_stats.median,
                    "q25": col_stats.q25,
                    "q75": col_stats.q75,
                    "standard_deviation": col_stats.stddev,
                    "variance": col_stats.variance
                })


            
            summary["columns"].append(col_info)


        # pass the summary to the model

        question = f"Provide a concise summary of the following dataset:\n\n{json.dumps(summary, indent=2)}"



        response = client.chat.completions.create(
                    messages=[
                        {
                            "role": "system",
                            "content": "You are an AI system that provides insight into datasets.",
                        },
                        {
                            "role": "user",
                            "content": question,
                        }
                    ],
                    max_tokens=4096,
                    temperature=1.0,
                    top_p=1.0,
                    model=deployment
                )

        response = response.choices[0].message.content

        return {"output": response, "tool": "describe_dataset", "content_type": "text"}

