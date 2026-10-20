import datetime
import os
import pandas as pd
import requests
from requests.auth import HTTPBasicAuth
from app.extensions import celery, db
from app.services.dhis_data_service import convert_dhis2_to_dataframe, to_dhis2_period
from app.modules.data_source.models import DataElement, DataValue, OrganisationMapping
from app.utils.database_utils import quote_identifier
from app.models.dataset import Connection, ConnectionLog, ConnectionLogFailed
from config import Config
import duckdb
from app.modules.data_source.utils import get_period_start
from app.modules.data_source.utils import get_organisation_unit_id
from flask_login import current_user

# @celery.task(name="dhis.fetch_dataframe")
def fetch_dhis_dataframe(connection_id):

    connection = db.session.query(Connection).get(connection_id)
    if not connection:
        return {"message": "Connection not found"}, 404

    log = ConnectionLog(
        connection_id=connection.id,
        message="DHIS2 data pull started",
        message_type="STARTED",
    )
    db.session.add(log)
    db.session.commit()
    log_id = log.id

    try:

        payload = connection.extras
        base_url = connection.host
        raw_start_date = payload["start_date"]
        start_date = datetime.datetime.fromisoformat(
            raw_start_date.replace("Z", "+00:00")
        ).strftime("%Y-%m-%d")
        period = to_dhis2_period(start_date, int(payload["period_type"]))

        dimensions = []
        if payload.get("dx"):
            dimensions.append(("dimension", f"dx:{payload['dx']}"))
        if payload.get("ou"):
            dimensions.append(("dimension", f"ou:{payload['ou']}"))
        dimensions.append(("dimension", f"pe:{period}"))

        params = dimensions + [
            ("showHierarchy", "false"),
            ("hierarchyMeta", "false"),
            ("includeMetadataDetails", "true"),
            ("includeNumDen", "true"),
            ("skipRounding", "false"),
            ("outputIdScheme", "NAME"),
        ]

        response = requests.get(
            f"{base_url}/api/analytics.json",
            params=params,
            auth=HTTPBasicAuth(connection.username, connection.password),
            timeout=(10, 120),
        )
        response.raise_for_status()

        df = convert_dhis2_to_dataframe(response.json())

        conn = duckdb.connect(database=':memory:')
        # load the dataframe to duckdb
        conn.register("_source_df", df)
        conn.execute("CREATE TABLE dhis_data AS SELECT * FROM _source_df")

        mapping = db.session.query(OrganisationMapping).get(connection.mapping_id) if connection.mapping_id else None
        if not mapping:
            return {"message": "Mapping not found"}, 404
        
        # load the mapping file 
        mapping_file_path = os.path.join(Config.PARQUET_PATH, mapping.file_name) if mapping.file_name else None
        if not mapping_file_path or not os.path.exists(mapping_file_path):
            raise FileNotFoundError(f"Mapping file not found at path: {mapping_file_path}")


        conn.execute(f"CREATE TABLE mapping_file AS SELECT * FROM parquet_scan('{mapping_file_path}')")

        mapping_org_column = payload.get("mapping_org_column")
        organisation_col = "organisation_id"
        # join the dhis_data with the mapping_file
        query = f"""
            CREATE TABLE joined_data AS
            SELECT d.*, m.{quote_identifier(mapping.master_facility_columns)} as {quote_identifier(organisation_col)}
            FROM dhis_data d
            LEFT JOIN mapping_file m
            ON d.organisation_unit_id = m.{quote_identifier(mapping_org_column)}
        """

        conn.execute(query) 


        # get distinct data and data_id values from the joined_data table as list
        distinct_data = conn.execute("SELECT DISTINCT data, data_id FROM joined_data").fetchall()
        distinct_data_list = [{"data": row[0], "data_id": row[1]} for row in distinct_data]

    
        # foreach of them check if there is a dataelment corresponding to them
        for item in distinct_data_list:
            data = item["data"]
            data_id = item['data_id']

            if data_id:
                existing_data_element = DataElement.query.filter_by(data_source_id=data_id).first()
                if not existing_data_element:
                    new_data_element = DataElement(name=data, data_source_id=data_id)
                    new_data_element.period_type_id = payload.get("period_type")
                    db.session.add(new_data_element)
                    db.session.commit()
        

        # get all the data elements from the database
        data_elements = db.session.query(DataElement).all()

        # read the data_elements into duckdb
        data_elements_df = pd.DataFrame([{"id": de.id, "name": de.name, "data_source_id": de.data_source_id} for de in data_elements])
        conn.register("data_elements", data_elements_df)

        # join the joined_data with the data_elements to get the data_element_id
        conn.execute(f"""
            CREATE TABLE final_data AS
            SELECT j.*, d.id as data_element_id
            FROM joined_data j
            LEFT JOIN data_elements d
            ON j.data_id = d.data_source_id
        """)

        final_data_df = conn.execute("SELECT * FROM final_data").fetchdf()
        final_data_df["report_date"] = final_data_df["Period"].apply(get_period_start)
        final_data_df["org_unit_id"] = final_data_df["organisation_id"].apply(get_organisation_unit_id)

        missing_element = final_data_df["data_element_id"].isna()

        if missing_element.any():
            missing_ids = (
                final_data_df.loc[missing_element, "data_id"]
                .dropna()
                .astype(str)
                .unique()
                .tolist()
            )
            # remove missing ids from final_data_df
            final_data_df = final_data_df[~missing_element]
            print(
                f"{missing_element.sum()} rows have no matching data element; "
                f"unmatched DHIS IDs: {missing_ids[:20]}"
            )



        unmatched = final_data_df["org_unit_id"].isna()
        if unmatched.any():
            print(f"Skipping {unmatched.sum()} rows with unmatched organisation units")
        final_data_df = final_data_df[~unmatched]

        inserted_count = 0
        updated_count = 0

        data_values = []
        for _, row in final_data_df.iterrows():
            data_value = DataValue(
                data_element_id=row["data_element_id"],
                value=row["Value"],
                organisation_unit_id=int(row["org_unit_id"]),
                report_date=row["report_date"],
                is_active=True,
                created_at=datetime.datetime.utcnow(),
                created_by=current_user.id,
            )
            # check if the data_value already exists in the database
            existing_data_value = (
                db.session.query(DataValue)
                .filter_by(
                    data_element_id=data_value.data_element_id,
                    organisation_unit_id=data_value.organisation_unit_id,
                    report_date=data_value.report_date,
                )
                .first()
            )
            if not existing_data_value:
                data_values.append(data_value)
                inserted_count += 1
            else:
                # update the existing data_value
                existing_data_value.value = data_value.value
                existing_data_value.is_active = True
                existing_data_value.updated_at = datetime.datetime.utcnow()
                existing_data_value.updated_by = current_user.id
                db.session.add(existing_data_value)
                updated_count += 1

        # bulk insert the data_values into the database
        db.session.add_all(data_values)
        db.session.commit()

        conn.close()

        log_summary ={
            'inserted_count': inserted_count,
            'updated_count': updated_count,
            'total_rows_processed': len(final_data_df),
            'missing_data_elements_count': missing_element.sum(),
            'unmatched_organisation_units_count': unmatched.sum(),
            'unique_missing_data_ids': missing_ids if missing_element.any() else [],
            'unique_unmatched_organisation_units': unmatched if unmatched.any() else []
        }

        log.message_type = "COMPLETED"
        log.message = f"DHIS2 data pull completed: {inserted_count} inserted, {updated_count} updated, {missing_element.sum()} missing data elements, {unmatched.sum()} unmatched organisation units"
        db.session.commit()


    except Exception as exc:
        log = db.session.get(ConnectionLog, log_id)
        log.message = "DHIS2 data pull failed"
        log.message_type = "FAILED"
        db.session.commit()

        db.session.add(ConnectionLogFailed(
        connection_log_id=log_id,
        failed_reason=str(exc),
        failed_data={
            "connection_id": connection.id,
            "start_date": payload.get("start_date"),
            "period_type": payload.get("period_type"),
            "mapping_id": connection.mapping_id,
        },
    ))

        return {"message": f"DHIS2 data pull failed: {str(exc)}"}, 500

    return {
        "columns": final_data_df.columns.tolist(),
        "records": [_json_safe(dv.to_dict()) for dv in data_values],
        "log_summary": log_summary
    }

def _json_safe(value):
    if isinstance(value, dict):
        return {key: _json_safe(item) for key, item in value.items()}
    if isinstance(value, (list, tuple)):
        return [_json_safe(item) for item in value]
    if value is pd.NA or value is pd.NaT:
        return None
    if hasattr(value, "item"):
        return _json_safe(value.item())
    return value