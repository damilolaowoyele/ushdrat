from app.extensions import db
from app.modules.visualize.models import ColumnStats
import itertools
from typing import List
from app.modules.visualize.services.data_processor import DatasetProcessor

class ChartPredictor:
    def __init__(self):
        pass

   
    def determine_chart_types1(self, data_types: list) -> list:
        """
            Determines the appropriate chart types for a given data type.

            Args:
                data_types (list): The data types to determine chart types for.

            Returns:
                list: A list of chart types that are appropriate for the given data types.
        """

        if len(data_types) == 1:
            data_type1 = data_types[0]
            if data_type1 == "numerical":
                return ["big_number"]
            elif data_type1 == "categorical":
                return ["bar", "pie", 'line', 'area']
            elif data_type1 == "time-series":
                return ["line", "area"]
            elif data_type1 == "geospatial":
                return ["heatmap"]
            elif data_type1 == "hierarchical":
                return ["treemap", "sunburst", "echarts_treemap"]
            elif data_type1 == "network":
                return []
        elif len(data_types) == 2:
            if data_types == sorted(["numerical", "categorical"]):
                return ["bar", "pie", "area", "line"]
            elif data_types == sorted(["numerical", "numerical"]):
                return ["table", "pivot_table"]
            elif data_types == sorted(["categorical", "categorical"]):
                return ["box_plot", "pivot_table"]
            elif data_types == sorted(["numerical", "time-series"]):
                return ["line", 'bar','area', 'timeseries']
            elif data_types == sorted(["numerical", "geospatial"]):
                return ["heatmap"]
            elif data_types == sorted(["numerical", "hierarchical"]):
                return ["treemap", "sunburst", "echarts_treemap"]
            elif data_types == sorted(["numerical", "network"]):
                return []
            elif data_types == sorted(["categorical", "time-series"]):
                return ["line", "area"]
            elif data_types == sorted(["categorical", "geospatial"]):
                return []
            elif data_types == sorted(["categorical", "hierarchical"]):
                return "treemap, sunburst", "echarts_treemap"
            elif data_types == sorted(["categorical", "network"]):
                return []
            elif data_types == sorted(["time-series", "geospatial"]):
                return ["heatmap", "cal_heatmap"]
            elif data_types == sorted(["time-series", "hierarchical"]):
                return ["area", "treemap"]
            elif data_types == sorted(["time-series", "network"]):
                return []
            elif data_types == sorted(["geospatial", "hierarchical"]):
                return ["treemap"]
            elif data_types == sorted(["geospatial", "network"]):
                return []
    
    def determine_chart_types(self, column_stats: List[ColumnStats]) -> list:
        """
            Determines the appropriate chart types for a given data type.

            Args:
                data_types (list): The data types to determine chart types for.

            Returns:
                list: A list of chart types that are appropriate for the given data types.
        """
        
        data_types = [column.data_type for column in column_stats]
        if len(column_stats) == 1:
            # if there is only one column, return the chart type based on the data type  
            data_type1 = data_types[0]
            if data_type1 == "numerical":
                return ["big_number"]
            elif data_type1 == "categorical":
                # if the unique count is less than 10, return bar and pie
                if column_stats[0].unique_count < 10:
                    return ["bar", "pie"]
                else:
                    return ['line', 'area']
            elif data_type1 == "time-series":
                return ["line", "area"]
            elif data_type1 == "geospatial":
                return ["heatmap"]
            elif data_type1 == "hierarchical":
                return ["treemap", "sunburst", "echarts_treemap"]
            elif data_type1 == "network":
                return []
        elif len(data_types) == 2:
            if data_types == sorted(["numerical", "categorical"]):
                # if the unique count of the categorical column is less than 10, return bar and pie
                if any(column.unique_count < 10 for column in column_stats if column.data_type == "categorical"):
                    return ["bar", "pie"]
                else:
                    return [ "area", "line"]
            elif data_types == sorted(["numerical", "numerical"]):
                return ["table", "pivot_table"]
            elif data_types == sorted(["categorical", "categorical"]):
                return ["box_plot", "pivot_table"]
            elif data_types == sorted(["numerical", "time-series"]):
                return ["line", 'bar','area', 'timeseries']
            elif data_types == sorted(["numerical", "geospatial"]):
                return ["heatmap"]
            elif data_types == sorted(["numerical", "hierarchical"]):
                return ["treemap", "sunburst", "echarts_treemap"]
            elif data_types == sorted(["numerical", "network"]):
                return []
            elif data_types == sorted(["categorical", "time-series"]):
                return ["line", "area"]
            elif data_types == sorted(["categorical", "geospatial"]):
                return []
            elif data_types == sorted(["categorical", "hierarchical"]):
                return "treemap, sunburst", "echarts_treemap"
            elif data_types == sorted(["categorical", "network"]):
                return []
            elif data_types == sorted(["time-series", "geospatial"]):
                return ["heatmap", "cal_heatmap"]
            elif data_types == sorted(["time-series", "hierarchical"]):
                return ["area", "treemap"]
            elif data_types == sorted(["time-series", "network"]):
                return []
            elif data_types == sorted(["geospatial", "hierarchical"]):
                return ["treemap"]
            elif data_types == sorted(["geospatial", "network"]):
                return []

    def list_combinations(self, strings):
        all_combinations = []

        # Only generate combinations up to length 3
        max_r = min(3, len(strings))
        for r in range(1, max_r + 1):
            combinations = itertools.combinations(strings, r)
            all_combinations.extend(combinations)

        return all_combinations


    def list_combinations1(self, strings):
        all_combinations = []

        # Generate all combinations for each possible length
        for r in range(1, len(strings) + 1):
            combinations = itertools.combinations(strings, r)
            all_combinations.extend(combinations)

        return all_combinations

    def predict_dataset_chart_types(self, dataset_id: int) -> list:

        """
            Predicts the appropriate chart types for a given dataset.

            Returns:
                list: A list of chart types that are appropriate for the given dataset.
        """

        column_stats = db.session.query(ColumnStats).filter(ColumnStats.table_id == dataset_id).all()

        if len(column_stats) == 0:
            dp = DatasetProcessor(dataset_id)
            dp.get_dataframe_stats()
            column_stats = db.session.query(ColumnStats).filter(ColumnStats.table_id == dataset_id).all()

        # remove columns that have only one unique value
        column_stats = [column for column in column_stats if column.unique_count > 1]
        # remove columns that have about 30% null values
        column_stats = [column for column in column_stats if (column.null_count / column.count) < 0.3]

        numeric_cols = [col for col in column_stats if col.data_type == 'numerical']
        categorical_cols = [col for col in column_stats if col.data_type == 'categorical']
        time_series_cols = [col for col in column_stats if col.data_type == 'time-series']

     
        column_names = [column.column_name for column in column_stats]

        result = []
        combinations = self.list_combinations(column_names)
        # take the first 10 combinations
        combinations = combinations[:10]

        for combination in combinations:
            #get the columns for each of the presentations
            # data_types  = []
            col_stats = [column for column in column_stats if column.column_name in combination]
            data_types = [col_stat.data_type for col_stat in col_stats]
            # for col in combination:
            #     # get the data type for the column
            #     column_stat = [column for column in column_stats if column.column_name == col][0]
            #     data_types.append(column_stat.data_type)

            chart_types = self.determine_chart_types(col_stats)
            if chart_types is not None:
                result.append({'columns': combination, 'viz_types': chart_types, 'data_types': data_types})
        
        print(f'Combinations: {len(combinations)}, Results: {len(result)}')
        return result
    
    def predict_dataset_chart_types_(self, dataset_id: int) -> list:
        """
            Predicts the appropriate chart types for a given dataset.

            Returns:
                list: A list of chart types that are appropriate for the given dataset.
        """

        column_stats = db.session.query(ColumnStats).filter(ColumnStats.table_id == dataset_id).all()

        if len(column_stats) == 0:
            dp = DatasetProcessor(dataset_id)
            dp.get_dataframe_stats()
            column_stats = db.session.query(ColumnStats).filter(ColumnStats.table_id == dataset_id).all()

        # remove columns that have only one unique value
        column_stats = [column for column in column_stats if column.unique_count > 1]
        # remove columns that have about 30% null values
        column_stats = [column for column in column_stats if (column.null_count / column.count) < 0.3]

        numeric_cols = [col for col in column_stats if col.data_type == 'numerical']
        categorical_cols = [col for col in column_stats if col.data_type == 'categorical']
        time_series_cols = [col for col in column_stats if col.data_type == 'time-series']

        charts = []
        for num_col in numeric_cols:
            for cat_col in categorical_cols:
                if cat_col.get_cardinality_type(cat_col.unique_count) == 'binary':
                    charts.append({'columns': [num_col.column_name, cat_col.column_name], 'viz_types': ['bar', 'pie'], 'data_types': ['numerical', 'categorical']})
                elif cat_col.get_cardinality_type(cat_col.unique_count) == 'low_cardinality':
                    charts.append({'columns': [num_col.column_name, cat_col.column_name], 'viz_types': ['bar', 'pie'], 'data_types': ['numerical', 'categorical']})
                elif cat_col.get_cardinality_type(cat_col.unique_count) == 'medium_cardinality':
                    charts.append({'columns': [num_col.column_name, cat_col.column_name], 'viz_types': ['line', 'area'], 'data_types': ['numerical', 'categorical']})

        for num_col in numeric_cols:
            for ts_col in time_series_cols:
                charts.append({'columns': [num_col.column_name, ts_col.column_name], 'viz_types': ['line','area', 'timeseries'], 'data_types': ['numerical', 'time-series']})

        for cat_col in categorical_cols:
            if cat_col.get_cardinality_type(cat_col.unique_count) in ['binary', 'low_cardinality']:
                charts.append({'columns': [cat_col.column_name], 'viz_types': ['bar', 'pie'], 'data_types': ['categorical']})
            elif cat_col.get_cardinality_type(cat_col.unique_count) == 'medium_cardinality':
                charts.append({'columns': [cat_col.column_name], 'viz_types': ['line', 'area'], 'data_types': ['categorical']})


     
        return charts


    