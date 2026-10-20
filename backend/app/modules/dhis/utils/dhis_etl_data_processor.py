import pandas as pd

from app.modules.dhis.utils.dhis_period_util import DHISPeriod
from .dhis_api_util import DHISApiUtil
from flask import current_app
from config import Config

class DHISETLDataProcessor:
    # initialize the class with DHISApiUtil object
    def __init__(self, dhis_api_util: DHISApiUtil):
        self.dhis_api_util = dhis_api_util



    def process_minimal(self, data_set_id, period, org_unit_id) -> pd.DataFrame:
            """
            Processes minimal data from DHIS2 API for a given data set, period and organisation unit. Save each of the files as parquet files. then return the joined dataframe withe the following columns: Data Element, Period, Site Name, Value, Start Date, End Date, Category, Attribute

            Args:
                data_set_id (str): The ID of the data set to retrieve data from.
                period (str): The period to retrieve data for.
                org_unit_id (str): The ID of the organisation unit to retrieve data for.

            Returns:
                pd.DataFrame: A pandas DataFrame containing the processed data.
            """

            try:
                
                data_elements = pd.DataFrame(self.dhis_api_util.get_data_elements())
                
                # drop columns code and periodType and rename name to dataElementName
                data_elements = data_elements.drop(columns=['code']).rename(columns={'name': 'dataElementName', 'id': 'dataElementId'})
                de_path = f"{Config.root.as_posix()}/app/vaults/dhis/{data_set_id}_data_elements.parquet"
                data_elements.to_parquet(de_path, index=False)
                # print(f"Data elements parquet file saved to: {de_path}")


                org_units = pd.DataFrame(self.dhis_api_util.get_organisation_units())
                # drop columns code and path and rename name to orgUnitName, id to orgUnitId
                org_units = org_units.drop(columns=['code', 'path']).rename(columns={'name': 'orgUnitName', 'id': 'orgUnitId'})
                ou_path = f"{Config.root.as_posix()}/app/vaults/dhis/{data_set_id}_org_units.parquet"
                org_units.to_parquet(ou_path, index=False)

                cocs = pd.DataFrame(self.dhis_api_util.get_category_option_combos())
                # drop column code and rename name to categoryOptionComboName, id to categoryOptionComboId
                cocs = cocs.rename(columns={'name': 'categoryOptionComboName', 'id': 'categoryOptionComboId'})
                cocs_path = f"{Config.root.as_posix()}/app/vaults/dhis/{data_set_id}_cocs.parquet"
                cocs.to_parquet(cocs_path, index=False)

                if 1==1:
                    return pd.DataFrame()  # Temporary return to avoid executing the rest of the code during testing

                data_values = pd.DataFrame(self.dhis_api_util.get_data_values(data_set_id, period, org_unit_id))

                # join org units to data values
                new_df = data_values.join(org_units.set_index('orgUnitId'), on='orgUnit', validate='m:1')

                # join data elements to data values
                new_df = new_df.join(data_elements.set_index('dataElementId'), on='dataElement', validate='m:1')

                # join category option combos to data values
                new_df = new_df.join(cocs.set_index('categoryOptionComboId'), on='categoryOptionCombo', validate='m:1')


                # drop columns
                new_df = new_df.drop(columns=['lastUpdated', 'created', 'dataElement', 'orgUnit', 'storedBy', 'categoryOptionCombo', 'comment', 'followup'])
                return new_df
            except Exception as e:
                print(f"Error processing DHIS2 data: {e}")
                return pd.DataFrame()




import duckdb
import pandas as pd
from pathlib import Path

class DHISDataProcessorInMemoryDuckDB:
    def __init__(self, dhis_api_util, config):
        self.dhis_api_util = dhis_api_util
        self.config = config
        self.vault_path = Path(config.root) / "app/vaults/dhis"
        self.vault_path.mkdir(parents=True, exist_ok=True)

        # In-memory DuckDB
        self.con = duckdb.connect(database=':memory:')
        # self._load_cached_dimensions()

    def _load_dimensions(self):
        """Fetch and register DHIS dimension tables (once per run)."""
        print("⬇️ Fetching data elements...")
        data_elements = pd.DataFrame(self.dhis_api_util.get_data_elements())
        data_elements = data_elements.drop(columns=['code', 'periodType'], errors='ignore')
        data_elements = data_elements.rename(columns={'id': 'dataElementId', 'name': 'dataElementName'})
        self.con.register("data_elements", data_elements)

        print("⬇️ Fetching org units...")
        org_units = pd.DataFrame(self.dhis_api_util.get_organisation_units())
        org_units = org_units.drop(columns=['code', 'path'], errors='ignore')
        org_units = org_units.rename(columns={'id': 'orgUnitId', 'name': 'OrganisationUnit'})
        self.con.register("org_units", org_units)

        print("⬇️ Fetching category option combos...")
        cocs = pd.DataFrame(self.dhis_api_util.get_category_option_combos())
        cocs = cocs.drop(columns=['code'], errors='ignore')
        cocs = cocs.rename(columns={'id': 'categoryOptionComboId', 'name': 'CategoryOptionComboName'})
        self.con.register("cocs", cocs)

    def _load_cached_dimensions(self):
        """Load already cached parquet dimension tables into memory."""
        # Register reference dimension tables
        self.con.execute("PRAGMA threads=4;")  # Parallelize joins for speed

        for name, suffix in [
            ("data_elements", "_data_elements.parquet"),
            ("org_units", "_org_units.parquet"),
            ("cocs", "_cocs.parquet")
        ]:
            path = next(self.vault_path.glob(f"*{suffix}"), None)
            if not path:
                raise FileNotFoundError(f"Missing cached file for {name}")
            print(f"📦 Loading {name} from {path.name}")
            self.con.execute(f"CREATE OR REPLACE TABLE {name} AS SELECT * FROM read_parquet('{path.as_posix()}')")

    def process_data_batches(self, data_set_id, period_list, org_unit_list):
        merged_path = self.vault_path / f"{data_set_id}_merged.parquet"
        self._load_dimensions()

        # If file exists, remove to start fresh
        if merged_path.exists():
            merged_path.unlink()

        for period in period_list:
            for org_unit_id in org_unit_list:
                print(f"⬇️ Fetching data values for period={period}, org_unit={org_unit_id}")

                # Fetch current batch
                data_values = pd.DataFrame(
                    self.dhis_api_util.get_data_values(data_set_id, period, org_unit_id)
                )

                if data_values.empty:
                    print(f"⚠️ No data for period={period}, org_unit={org_unit_id}")
                    continue

                # Register this batch as an in-memory DuckDB table
                self.con.register("data_values", data_values)

                s, e = DHISPeriod.dhis2_period_to_dates(period)

                # Perform joins with cached dimension tables
                joined_df = self.con.execute(f"""
                    SELECT
                        dv.*,
                        ou.organisationUnit,
                        de.dataElementName,
                        coc.CategoryOptionComboName AS category,
                        aoc.CategoryOptionComboName AS orgAttribute,
                        '{s}' AS startDate,
                        '{e}' AS endDate
                    FROM data_values dv
                    LEFT JOIN org_units ou ON dv.orgUnit = ou.orgUnitId
                    LEFT JOIN data_elements de ON dv.dataElement = de.dataElementId
                    LEFT JOIN cocs coc ON dv.categoryOptionCombo = coc.categoryOptionComboId
                    LEFT JOIN cocs aoc ON dv.attributeOptionCombo = aoc.categoryOptionComboId
                """).fetchdf()

                # Drop unnecessary columns
                drop_cols = [
                    "lastUpdated", "created",
                    "storedBy", "categoryOptionCombo", "comment", "followup","attributeOptionCombo"
                ]
                joined_df = joined_df.drop(columns=[c for c in drop_cols if c in joined_df.columns], errors="ignore")

                # Append to parquet incrementally
                self._append_to_parquet(joined_df, merged_path)

                print(f"✅ Processed {len(joined_df)} rows for period={period}, org_unit={org_unit_id}")

        print(f"💾 Final merged parquet: {merged_path.as_posix()}")
        return merged_path

    def process_data_batches_by_dates(self, data_set_id, start_date, end_date, org_unit_id, file_path, period_type='Monthly'):
        merged_path = Path(file_path) #self.vault_path / f"{data_set_id}_merged.parquet"
        self._load_dimensions()

        # get all the periods between start_date and end_date
        period_list = DHISPeriod.get_periods_between(start_date, end_date, period_type)

        # If file exists, remove to start fresh
        if merged_path.exists():
            merged_path.unlink()

        print(f"⬇️ Fetching data values for data_set_id={data_set_id}, start_date={start_date}, end_date={end_date}, org_unit={org_unit_id}")
        for period in period_list:
            print(f"➡️ Fetching period={period}...")
            data_values = pd.DataFrame(
                    self.dhis_api_util.get_data_values(data_set_id, period, org_unit_id)
                )
            
            print(f"   Retrieved {len(data_values)} rows.")
            
            if data_values.empty:
                print(f"⚠️ No more data for period={period}. Continuing to next period.")
                continue

            self.con.register("data_values", data_values)

            s, e = DHISPeriod.dhis2_period_to_dates(period)

            # Perform joins with cached dimension tables
            joined_df = self.con.execute(f"""
                    SELECT
                        dv.*,
                        ou.organisationUnit,
                        de.dataElementName,
                        coc.CategoryOptionComboName AS category,
                        aoc.CategoryOptionComboName AS orgAttribute,
                        '{s}' AS startDate,
                        '{e}' AS endDate
                    FROM data_values dv
                    LEFT JOIN org_units ou ON dv.orgUnit = ou.orgUnitId
                    LEFT JOIN data_elements de ON dv.dataElement = de.dataElementId
                    LEFT JOIN cocs coc ON dv.categoryOptionCombo = coc.categoryOptionComboId
                    LEFT JOIN cocs aoc ON dv.attributeOptionCombo = aoc.categoryOptionComboId
                """).fetchdf()
            
            # Drop unnecessary columns
            drop_cols = [
                "lastUpdated", "created",
                "storedBy", "categoryOptionCombo", "comment", "followup","attributeOptionCombo"
            ]
            joined_df = joined_df.drop(columns=[c for c in drop_cols if c in joined_df.columns], errors="ignore")

            # Append to parquet incrementally
            self._append_to_parquet(joined_df, merged_path)



        print(f"💾 Final merged parquet: {merged_path.as_posix()}")
        return merged_path

    def _append_to_parquet(self, df: pd.DataFrame, path: Path):
        """Append a DataFrame to a Parquet file using DuckDB (fast and memory safe)."""
        self.con.register("to_append", df)
        if path.exists():
            self.con.execute(f"""
                COPY to_append TO '{path.as_posix()}' (FORMAT PARQUET, APPEND TRUE);
            """)
        else:
            self.con.execute(f"""
                COPY to_append TO '{path.as_posix()}' (FORMAT PARQUET);
            """)