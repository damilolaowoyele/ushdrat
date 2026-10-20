import json
from typing import List
from app.modules.visualize.entities import ChartData, ChartMetric, FilterOption
from app.modules.visualize.models import Chart, ColumnStats
from app.utils.dataset_utils import get_chart_query_data, get_dataset_file_path
from app.extensions import db, client, deployment
from app.models.dataset import Dataset
import duckdb



def chart_operation(chart: Chart, ops: dict) -> dict:
    if ops["tool"] == "add_chart_filter":
        filters = ops['result']
        # convert filters to filterOption
        if not filters:
            return {"error": "No filters provided"}
        filters = [FilterOption(**filter) for filter in filters]
        metrics = [ChartMetric(**metric) for metric in chart.metrics]
        print(f"Metrics: {metrics}")
        chart_data = ChartData(dataset_id=chart.dataset_id, columns=chart.dimensions, metrics=metrics, filters=filters, data=chart.data, version=None)
        chart_item = get_chart_query_data(chart_data, limit=10)

        return {"result": chart_item, "tool": "chart"}

    return {"error": "Invalid operation"}

def explain_dataset_summary(dataset_id: int) -> dict:
    """
    Generate a description for the specified dataset.

    Args:
        dataset_id: The ID of the dataset to describe.

    Returns:
        dict: A dictionary containing the dataset description.
    """

    n_samples = 5
    dataset = db.session.query(Dataset).filter_by(id=dataset_id).first()

    column_stats = db.session.query(ColumnStats).filter_by(table_id=dataset_id).all()
    file_path = get_dataset_file_path(dataset_id)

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

    return {"result": response, "tool": "describe_dataset", "content_type": "text"}
