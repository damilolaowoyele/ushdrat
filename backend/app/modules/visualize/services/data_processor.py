from app.extensions import db
from app.modules.visualize.models import ColumnStats
from app.utils.dataset_utils import  get_table_data
import pandas as pd
from app.modules.visualize.services.dataset_analytics import DatasetAnalytic
import numpy as np

class DatasetProcessor:
    def __init__(self, dataset_id):
        self.dataset_id = dataset_id

    # ----------------- Cleaning -----------------
    def clean_dataframe(self, df: pd.DataFrame, threshold: float = 0.7) -> pd.DataFrame:
        """Remove columns with less than `threshold` proportion of valid data."""
        valid_cols = []
        null_like = {"", "none", "null", "na", "n/a", "nan", "missing", "unknown"}

        for col in df.columns:
            col_data = df[col]
            non_null_count = col_data.notna().sum()

            if pd.api.types.is_object_dtype(col_data):
                non_null_count -= col_data.astype(str).str.strip().str.lower().isin(null_like).sum()

            valid_ratio = non_null_count / len(df)
            if valid_ratio >= threshold:
                valid_cols.append(col)

        return df[valid_cols]
    

    def safe_float(self,val):
        try:
            return float(val)
        except (ValueError, TypeError):
            return None

    def get_dataframe_stats(self):

        data = get_table_data(self.dataset_id)
        da = DatasetAnalytic(data)
        data_types = da.get_df_column_datatypes()

        df1 = data.describe(include='all')
      
        df = df1.transpose()
        df = df.reset_index()

        print(df)

        # Only compute median for numeric columns
        numeric_cols = data.select_dtypes(include='number').columns

        # Create a dictionary for medians and variances only for numeric columns
        median_dict = data[numeric_cols].median().to_dict()
        variance_dict = data[numeric_cols].var().to_dict()
        mean_dict = data[numeric_cols].mean().to_dict()
        std_dict = data[numeric_cols].std().to_dict()

        # Map median and variance only for numeric columns, else set as None
        def get_median(col):
            return median_dict.get(col, None)

        def get_variance(col):
            return variance_dict.get(col, None)
        
        def get_mean(col):
            return mean_dict.get(col, None)
        
        def get_std(col):
            return std_dict.get(col, None)
        

        # change index to column_name
        df = df.rename(columns={"index": "column_name"})
        df["median"] = df['column_name'].map(get_median)
        df["variance"] = df['column_name'].map(get_variance)
        df["mean"] = df['column_name'].map(get_mean)
        df["nulls"] = df['column_name'].map(data.isna().sum().to_dict())
        df["std"] = df['column_name'].map(get_std)
        # get data type from the data_types dictionary
        df["dtype"] = df['column_name'].map(data_types)

        df["unique"] = df['column_name'].map(data.nunique().to_dict())

        # change nan to none
        df = df.fillna(0)

        #round the values in the datatable to 2 decimal places
        df = df.applymap(lambda x: round(x, 2) if isinstance(x, (float, int)) else x)
        rv = df.to_dict(orient="records")

        # remove all the records for the table from the ColumnStats table
        db.session.query(ColumnStats).filter(ColumnStats.table_id == self.dataset_id).delete()
        db.session.commit()

        # add the data into ColumnStats and save to the database
        item_added = False
        for record in rv:
            print("Adding record:", record)

            col_stat = ColumnStats(
                column_name=record['column_name'],
                count=self.safe_float(record['count']),
                mean=self.safe_float(record['mean']),
                stddev=self.safe_float(record['std']),
                min=self.safe_float(record['min']),
                q25=self.safe_float(record['25%']),
                median=self.safe_float(record['median']),
                q75=self.safe_float(record['75%']),
                max=self.safe_float(record['max']),
                variance=self.safe_float(record['variance']),
                unique_count=self.safe_float(record['unique']),
                null_count=self.safe_float(record['nulls']),
                table_id=self.dataset_id,
                data_type=record['dtype']
            )
            db.session.add(col_stat)
            item_added = True

        if item_added:
            # remove all the records for the table from the ColumnStats table
            #db.session.query(ColumnStats).filter(ColumnStats.table_id == self.dataset_id).delete()
            db.session.commit()
   
        return rv

