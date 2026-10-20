import pandas as pd
import numpy as np
import datetime as dt
import geopandas as gpd
import networkx as nx
import itertools

class DatasetAnalytic:
    def __init__(self, df: pd.DataFrame):
        self.df = df

    # ----------------- Classification Helpers -----------------
    def classify_categorical(self, col_data: pd.Series):
        """Classify categorical column as binary, low-cardinality, or high-cardinality."""
        unique_vals = col_data.dropna().unique()
        normalized = [str(val).strip().lower() for val in unique_vals if str(val).strip() != ""]
        null_like = {"none", "null", "na", "n/a", "nan", "missing", "unknown"}
        cleaned = [val for val in normalized if val not in null_like]

        n_unique = len(set(cleaned))
        binary_keywords = {"yes", "no", "true", "false", "positive", "negative", "male", "female", "on", "off"}

        if n_unique == 2:
            return "binary"
        elif set(cleaned).issubset(binary_keywords):
            return "binary"
        elif 2 < n_unique <= 5:
            return "low_cardinality"
        elif 5 < n_unique <= 20:
            return "medium_cardinality"
        else:
            return "high_cardinality"


    def is_year_column(self, col_data: pd.Series) -> bool:
        """Detect if a numeric column is a 'year' column."""
        if not pd.api.types.is_integer_dtype(col_data):
            return False

        unique_vals = col_data.dropna().unique()
        if len(unique_vals) == 0:
            return False

        min_val, max_val = int(col_data.min()), int(col_data.max())
        return 1900 <= min_val <= 2100 and 1900 <= max_val <= 2100 and all(len(str(v)) == 4 for v in unique_vals)


    def is_month_column(self, col_data: pd.Series) -> bool:
        """Detect if a column is a 'month' column (1–12)."""
        if not pd.api.types.is_integer_dtype(col_data):
            return False

        unique_vals = col_data.dropna().unique()
        if len(unique_vals) == 0:
            return False

        return np.isin(unique_vals, np.arange(1, 13)).all()


    def get_df_column_datatypes(self) -> dict:
        """
            Returns a dictionary of the data types for each column in the dataframe.

            Returns:
                dict: A dictionary of the data types for each column in the dataframe.
        """
        df = self.df
        datatype_dict = {}
        for column in df.columns:

            datatype_dict[column] = self.get_column_datatype(column)

            # if pd.api.types.is_object_dtype(df[column]) or isinstance(df[column].dtype, pd.CategoricalDtype) or pd.api.types.is_bool_dtype(df[column]):
            #     datatype_dict[column] = 'categorical'

            # elif self.is_year_column(df[column]) or self.is_month_column(df[column]):
            #     datatype_dict[column] = 'categorical'
            # # Check for uncategorical data
            # # elif df[column].dtype == 'object' and not pd.api.types.is_categorical_dtype(df[column]):
            # #     datatype_dict[column] = 'object'
            # # Check for categorical data
            # elif pd.api.types.is_object_dtype(df[column]) or isinstance(df[column].dtype, pd.CategoricalDtype) or pd.api.types.is_bool_dtype(df[column]):
            #     datatype_dict[column] = 'categorical'
            # # Check for time-series data
            # elif pd.api.types.is_datetime64_any_dtype(df[column]):
            #     datatype_dict[column] = 'time-series'
            # # Check for hierarchical data
            # elif pd.api.types.is_categorical_dtype(df[column].dtype) and df[column].cat.ordered:
            #     datatype_dict[column] = 'hierarchical'
            # # Check for geospatial data
            # elif isinstance(df[column].iloc[0], gpd.geoseries.GeoSeries):
            #     datatype_dict[column] = 'geospatial'
            # # Check for network data
            # elif isinstance(df[column].iloc[0], nx.classes.reportviews.NodeView):
            #     datatype_dict[column] = 'network'
            # elif np.issubdtype(df[column].dtype, np.number):
            #     datatype_dict[column] = 'numerical'
        return datatype_dict

    def get_column_datatype(self, column: str) -> str:
        """
            Returns the data type for a given column.

            Args:
                column (str): The column to determine the data type for.

            Returns:
                str: The data type for the given column.
        """
        data_type = None

        df = self.df

        if pd.api.types.is_object_dtype(df[column]) or isinstance(df[column].dtype, pd.CategoricalDtype) or pd.api.types.is_bool_dtype(df[column]):
            data_type = 'categorical'

        elif self.is_year_column(df[column]) or self.is_month_column(df[column]):
            data_type = 'categorical'
  
        elif pd.api.types.is_object_dtype(df[column]) or isinstance(df[column].dtype, pd.CategoricalDtype) or pd.api.types.is_bool_dtype(df[column]):
            data_type = 'categorical'
        # Check for time-series data
        elif pd.api.types.is_datetime64_any_dtype(df[column]):
            data_type = 'time-series'
        # Check for hierarchical data
        elif pd.api.types.is_categorical_dtype(df[column].dtype) and df[column].cat.ordered:
            data_type = 'hierarchical'
        # Check for geospatial data
        elif isinstance(df[column].iloc[0], gpd.geoseries.GeoSeries):
            data_type = 'geospatial'
        # Check for network data
        elif isinstance(df[column].iloc[0], nx.classes.reportviews.NodeView):
            data_type = 'network'
        elif np.issubdtype(df[column].dtype, np.number):
            data_type = 'numerical'

        # # Check for numerical data
        # if np.issubdtype(df[column].dtype, np.number):
        #     return 'numerical'
        # # Check for categorical data
        # elif df[column].dtype == 'object' or pd.api.types.is_categorical_dtype(df[column]):
        #     return 'categorical'
        # # Check for time-series data
        # elif pd.api.types.is_datetime64_any_dtype(df[column]):
        #     return 'time-series'
        # # Check for hierarchical data
        # elif pd.api.types.is_categorical_dtype(df[column].dtype) and df[column].cat.ordered:
        #     return 'hierarchical'
        # # Check for geospatial data
        # elif isinstance(df[column].iloc[0], gpd.geoseries.GeoSeries):
        #     return 'geospatial'
        # # Check for network data
        # elif isinstance(df[column].iloc[0], nx.classes.reportviews.NodeView):
        #     return 'network'

        return data_type

    def determine_chart_type(self, data_type: str) -> list:
        """
            Determines the appropriate chart types for a given data type.

            Args:
                data_type (str): The data type to determine chart types for.

            Returns:
                list: A list of chart types that are appropriate for the given data type.
        """

        if data_type == "numerical":
            return ["line", "deck_scatter", "box_plot", "histogram", "big_number", "dist_bar", "big_number_total"]
        elif data_type == "categorical":
            return ["bar", "pie", "deck_scatter", "dist_bar", "table"]
        elif data_type == "time-series":
            return ["line", "area", "echarts_timeseries_line", "echarts_timeseries_bar", "echarts_timeseries_scatter", "mixed_timeseries" ]
        elif data_type == "geospatial":
            return ["bubble","bubble_v2", "heatmap", "cal_heatmap", "country_map", "world_map"]
        elif data_type == "hierarchical":
            return ["treemap_v2", "sunburst"]
        elif data_type == "network":
            return ["graph_chart"]
        elif data_type == 'object':
            return ["table", "word_cloud"]


    def get_chart_predictions(self, columns: list = None) -> list:
        """
            Suggests chart types for each column in the dataframe.

            Args:
                columns (list): A list of columns to suggest chart types for.

            Returns:
                list: A list of chart types that are appropriate for each column in the dataframe.
        """

        df = self.df
        datatype_dict = self.get_df_column_datatypes()
        if columns is None:
            columns = df.columns
        chart_types = []
        for column in columns:
            chart_types.extend(self.determine_chart_type(datatype_dict[column]))
        return chart_types


    def is_latitude(column):
        # Check if all values are in the valid latitude range
        return all(-90 <= value <= 90 for value in column)

    def is_longitude(column):
        # Check if all values are in the valid longitude range
        return all(-180 <= value <= 180 for value in column)


    def contains_iso_country_codes(column):
        # Check if any value in the column matches the ISO country code pattern
        return any(bool(iso_country_code_pattern.match(str(value)) if not pd.isnull(value) else False) for value in column)

