import datetime
from logging import root
import uuid

from app.modules.data_source.models import DataElement, OrganisationUnit, DataValue
from app.modules.data_source.utils import get_period_start
from app.modules.data_source.utils import get_organisation_unit_id
from app.models.dataset import Columns, Dataset, DatasetFiles
from app.modules.data_source.utils import indicator_to_sql
from .models import Indicator, OrganisationMapping
from config import Config
from flask import jsonify, make_response, request
from werkzeug.utils import secure_filename
from app.commons.resource import BaseResource
from app.utils.dataset_utils import convert_file_to_parquet, get_file_schema
from flask_login import current_user
from app.extensions import db
from pathlib import Path
import duckdb
from flask_restful import Resource
import json
import pandas as pd
import os 

class DataElementResource(BaseResource):
    """
    View for handling data element-related operations.
    This can be used to fetch or post data element configurations or data.
    """

    def __init__(self):
        super().__init__(model=DataElement, login_required_endpoints={
            'get': True,  # Allow public access to GET requests
            'post': True,  # Require login for POST requests
            'put': True,   # Require login for PUT requests
            'delete': True  # Require login for DELETE requests
        }, roles_required_endpoints={'get': [], 'post': [], 'put': [], 'delete': []})

class IndicatorResource(BaseResource):
    def __init__(self):
        from app.modules.data_source.models import Indicator
        super().__init__(model=Indicator, login_required_endpoints={
            'get': True,
            'post': True,
            'put': True,
            'delete': True
        }, roles_required_endpoints={'get': [], 'post': [], 'put': [], 'delete': []})

    def post(self):
        from app.modules.data_source.models import Indicator
        data = request.get_json(force=True)

        indicator = Indicator(
            name=data.get('name'),
            code=data.get('code'),
            description=data.get('description'),
            type=data.get('type'),
            factor=data.get('factor'),
            numerator=data.get('numerator'),      # keep as native list/dict
            denominator=data.get('denominator'),  # keep as native list/dict
            thresholds=data.get('thresholds'),    # keep as native dict
            status=data.get('status'),
            created_by=current_user.id if current_user.is_authenticated else None,
        )

        db.session.add(indicator)
        db.session.commit()

        return make_response(jsonify(indicator.to_dict()), 201)

    def put(self, id):
        indicator = self.model.query.get_or_404(id)
        data = request.get_json(force=True)

        for field in ('name', 'code', 'description', 'type', 'factor',
                      'numerator', 'denominator', 'thresholds', 'status'):
            if field in data:
                setattr(indicator, field, data[field])

        indicator.updated_by = current_user.id if current_user.is_authenticated else None
        db.session.commit()

        return make_response(jsonify(indicator.to_dict()), 200)

class OrganisationUnitResource(BaseResource):
    """
    View for handling organisation unit-related operations.
    This can be used to fetch or post organisation unit configurations or data.
    """

    def __init__(self):
        super().__init__(model=OrganisationUnit, login_required_endpoints={
            'get': True,  # Allow public access to GET requests
            'post': True,  # Require login for POST requests
            'put': True,   # Require login for PUT requests
            'delete': True  # Require login for DELETE requests
        }, roles_required_endpoints={'get': [], 'post': [], 'put': [], 'delete': []})


    
    def get(self, id=None):
        if id:
            return make_response(jsonify(self.model.query.get(id).to_dict()))
        else:
            roots = OrganisationUnit.query.filter_by(parent_id=None).all()
            return make_response(jsonify([unit.to_dict() for unit in roots]))



class DataValueResource(BaseResource):
    """
    View for handling data value-related operations.
    This can be used to fetch or post data value configurations or data.
    """

    def __init__(self):
        super().__init__(model=DataValue, login_required_endpoints={
            'get': True,  # Allow public access to GET requests
            'post': True,  # Require login for POST requests
            'put': True,   # Require login for PUT requests
            'delete': True  # Require login for DELETE requests
        }, roles_required_endpoints={'get': [], 'post': [], 'put': [], 'delete': []})


class PeriodTypeResource(BaseResource):
    """
    View for handling period type-related operations.
    This can be used to fetch or post period type configurations or data.
    """

    def __init__(self):
        from app.modules.data_source.models import PeriodType
        super().__init__(model=PeriodType, login_required_endpoints={
            'get': True,  # Allow public access to GET requests
            'post': True,  # Require login for POST requests
            'put': True,   # Require login for PUT requests
            'delete': True  # Require login for DELETE requests
        }, roles_required_endpoints={'get': [], 'post': [''], 'put': [''], 'delete': ['']})



class OrganisationUnitLevelResource(BaseResource):
    """
    View for handling organisation unit level-related operations.
    This can be used to fetch or post organisation unit level configurations or data.
    """

    def __init__(self):
        from app.modules.data_source.models import OrganisationUnitLevel
        super().__init__(model=OrganisationUnitLevel, login_required_endpoints={
            'get': True,  # Allow public access to GET requests
            'post': True,  # Require login for POST requests
            'put': True,   # Require login for PUT requests
            'delete': True  # Require login for DELETE requests
        }, roles_required_endpoints={'get': [], 'post': [], 'put': [], 'delete': []})
        


class OrganisationMappingResource(BaseResource):
    """
    View for handling organisation mapping-related operations.
    This can be used to fetch or post organisation mapping configurations or data.
    """

    def __init__(self):
        from app.modules.data_source.models import OrganisationMapping
        super().__init__(model=OrganisationMapping, login_required_endpoints={
            'get': True,  # Allow public access to GET requests
            'post': True,  # Require login for POST requests
            'put': True,   # Require login for PUT requests
            'delete': True  # Require login for DELETE requests
        }, roles_required_endpoints={'get': [], 'post': [], 'put': [], 'delete': []})



    def post(self):
        file = request.files.get("file")
        mapping_json = request.form.get("json")
        # sheet name if the uploaded file is an Excel file
        sheet_name = request.form.get("sheet_name", None)

        if not file or not mapping_json:
            return {"message": "File and JSON data are required"}, 400

        try:
            

            mapping = json.loads(mapping_json)
        except json.JSONDecodeError:
            return {"message": "Invalid mapping JSON"}, 400

        filename = secure_filename(file.filename)

        ext = Path(filename).suffix.lower()

        upload_dir = Path(Config.UPLOAD_PATH)
        upload_dir.mkdir(parents=True, exist_ok=True)

        input_path = upload_dir / filename
        file.save(input_path)

        parquet_dir = Path(Config.PARQUET_PATH)
        parquet_dir.mkdir(parents=True, exist_ok=True)

        parquet_path = parquet_dir / f"{Path(filename).stem}.parquet"

        parquet_path = convert_file_to_parquet(
                    input_path=str(input_path),
                    output_path=str(parquet_path),
                    sheet_name=sheet_name if ext in {".xls", ".xlsx"} else None,
        )



        result = get_file_schema(parquet_path)
        file_schema = result['schema']

        serializable_schema = {
            key: str(value) if not isinstance(value, (str, int, float, list, dict)) else value
            for key, value in file_schema.items()
        }

        json_array = [{"name": key, "data_type": value } for key, value in serializable_schema.items()]

        mapping_id = mapping.get('id')
        if mapping_id:
            mp = OrganisationMapping.query.get(mapping_id)
            if mp:
                mp.file_name = parquet_path
                mp.name = mapping['name']
                mp.column_definitions = json_array
                mp.updated_by = current_user.id if current_user else None
                db.session.commit()
                return make_response(jsonify(mp.to_dict()), 200)

        mp = OrganisationMapping(
            file_name=parquet_path,
            name=mapping['name'],
            column_definitions=json_array,
            created_by=current_user.id if current_user else None
        )


        db.session.add(mp)
        db.session.commit()

        return make_response(jsonify(mp.to_dict()), 201)
    
def quote_identifier(identifier):
    quoted = f'"{identifier.replace(chr(34), chr(34) * 2)}"'
    return quoted.strip()

class FileDatasourceAPI(Resource):
    

    def get(self):
        return {"message": "FileDatasourceAPI is working"}, 200
    
    def post(self):
        file = request.files.get("file")
        json_data = request.form.get("json")

        try:
            post_data = json.loads(json_data)
            # get the mapping id if it exists
            mapping_id = post_data.get('org_mapping_id')
            mapping = db.session.query(OrganisationMapping).get(mapping_id) if mapping_id else None
            if not mapping:
                return {"message": "Mapping not found"}, 404
            
            # load the mapping file 
            mapping_file_path = os.path.join(Config.PARQUET_PATH, mapping.file_name) if mapping.file_name else None

            if not mapping_file_path or not os.path.exists(mapping_file_path):
                return {"message": "Mapping file not found"}, 404
            # load the mapping file if it exists
            
            
            # proceed with handling the file upload and mapping update
            if file:
                filename = secure_filename(file.filename)
                upload_dir = Path(Config.UPLOAD_PATH)
                upload_dir.mkdir(parents=True, exist_ok=True)

                input_path = upload_dir / filename
                file.save(input_path)

                parquet_dir = Path(Config.PARQUET_PATH)
                parquet_dir.mkdir(parents=True, exist_ok=True)

                parquet_path = parquet_dir / f"{Path(filename).stem}.parquet"

                sheet_name = post_data.get("sheet_name", None)

                parquet_path = convert_file_to_parquet(
                            input_path=str(input_path),
                            output_path=str(parquet_path),
                            sheet_name=sheet_name,
                )

                # read the uploaded file to duckdb connection for further processing
                con = duckdb.connect(database=':memory:')
                # con.execute(f"CREATE TABLE uploaded_file AS SELECT * FROM parquet_scan('{parquet_path}')")
                con.execute(
                    f"CREATE TABLE uploaded_file AS SELECT * FROM parquet_scan('{parquet_path}')"
                )

                columns = con.execute("""
                    SELECT column_name
                    FROM information_schema.columns
                    WHERE table_name = 'uploaded_file'
                    ORDER BY ordinal_position
                """).fetchall()

                for (column_name,) in columns:
                    cleaned_name = column_name.strip()

                    if cleaned_name != column_name:
                        con.execute(f"""
                            ALTER TABLE uploaded_file
                            RENAME COLUMN {quote_identifier(column_name)}
                            TO {quote_identifier(cleaned_name)}
                        """)

                # load the the mapping file into duckdb connection for further processing
                con.execute(f"CREATE TABLE mapping_file AS SELECT * FROM parquet_scan('{mapping_file_path}')")

                # perform any necessary joins or transformations between the uploaded file and the mapping file
                data_file_org_column = post_data.get("data_file_org_column")
                mapping_org_column = post_data.get("mapping_org_column")

                master_facility_id_column = post_data.get("master_facility_id_column")

                # perform any necessary joins or transformations between the uploaded file and the mapping file using the provided columns
                organisation_col = "organisation_id"

                con.execute(f"""
                    CREATE TABLE joined_data AS
                    SELECT u.*, m.{quote_identifier(master_facility_id_column)} as {quote_identifier(organisation_col)}
                    FROM uploaded_file u
                    LEFT JOIN mapping_file m
                    ON u.{quote_identifier(data_file_org_column)} = m.{quote_identifier(mapping_org_column)}
                """)
                
                period_col = post_data.get("period_column")

                value_col_mappings = post_data.get("mappings")
                # foreach of the value column mappings, check if the data_element is empty and create a new data element with the the source column name
                for mapping in value_col_mappings:
                    source_column_name = mapping.get("source_column_name")
                    data_element = mapping.get("data_element")
                    if not data_element:
                        # check if a data element with the same name already exists
                        existing_data_element = DataElement.query.filter_by(name=source_column_name).first()
                        if existing_data_element:
                            mapping["data_element"] = existing_data_element.id
                            continue
                        # create a new data element with the source column name
                        new_data_element = DataElement(name=source_column_name)
                        new_data_element.period_type_id = 3
                        db.session.add(new_data_element)
                        db.session.commit()
                        mapping["data_element"] = new_data_element.id

                value_cols = [mapping.get("source_column_name") for mapping in value_col_mappings]

                # drop all columns from the uploaded file that are not in the value columns list and period column and organisation column
                columns_to_keep = value_cols + [period_col, organisation_col]
                query = f"""
                    CREATE TABLE filtered_uploaded_file AS
                    SELECT {', '.join([quote_identifier(col) for col in columns_to_keep])}
                    FROM joined_data
                """
                print("Executing query for filtered_uploaded_file:")
                print(query)
                con.execute(query)

                # unpivot the filtered uploaded file to have a long format with  value columns
                value_cols_str = ', '.join([quote_identifier(col) for col in value_cols])
                query = f''' CREATE TABLE unpivoted_data AS
                    SELECT
                        data_element_id,
                        value,
                        {quote_identifier(period_col)} AS period,
                        {quote_identifier(organisation_col)} AS organisation_unit_code
                    FROM filtered_uploaded_file
                    UNPIVOT (value FOR data_element_id IN ({value_cols_str}))
                '''
                print("Executing query for unpivoted_data:")
                print(query)
                con.execute(query)

                # get all the data elements from the database
                data_elements = db.session.query(DataElement).all()

                # read the data_elements into duckdb
                data_elements_df = pd.DataFrame([{"id": de.id, "name": de.name} for de in data_elements])
                con.register("data_elements", data_elements_df)
                
                # join the unpivoted data with the data elements to get the data element names
                con.execute("""
                    CREATE TABLE final_data AS
                    SELECT d.id as data_element_id, u.value, u.period, u.organisation_unit_code
                    FROM unpivoted_data u
                    JOIN data_elements d
                    ON u.data_element_id = d.name
                """)

                # read the final_data table into a pandas DataFrame
                final_data_df = con.execute("SELECT * FROM final_data").fetchdf()
                final_data_df["report_date"] = final_data_df["period"].apply(get_period_start)
                final_data_df["organisation_unit_id"] = final_data_df["organisation_unit_code"].apply(get_organisation_unit_id)

                unmatched = final_data_df["organisation_unit_id"].isna()
                if unmatched.any():
                    print(f"Skipping {unmatched.sum()} rows with unmatched organisation units")
                final_data_df = final_data_df[~unmatched]

                for _, row in final_data_df.iterrows():
                    data_value = DataValue(
                        data_element_id=int(row["data_element_id"]),
                        value=row["value"],
                        organisation_unit_id=int(row["organisation_unit_id"]),
                        report_date=row["report_date"],
                        is_active=True,
                    )
                    db.session.add(data_value)

                db.session.commit()

                return make_response(final_data_df.to_json(orient="records", date_format="iso"), 200)
                
            else:
                return {"message": "No file uploaded"}, 400

        except json.JSONDecodeError:
            return {"message": "Invalid mapping JSON"}, 400
        return {"message": "FileDatasourceAPI POST is working"}, 200
    


class DataSetCreator(Resource):

    def get(self):
        page = request.args.get("page", 1, type=int)
        page_size = request.args.get("pageSize", 20, type=int)
        parquet_file_name = f"data_full.parquet" # filename
        parquet_path = f'{Config.PARQUET_PATH}{parquet_file_name}'

        # get one indicator for demonstration purposes
        # from .models import Indicator
        # indicator = db.session.query(Indicator).first()

        # query = indicator_to_sql(indicator)
        # print(f"Generated SQL query for indicator {indicator.code}: {query}")


        # read the parquet file into a DataFrame using duckdb
        con = duckdb.connect(database=':memory:')
        # df = con.execute(f"SELECT * FROM read_parquet('{parquet_path}' )").fetchdf()
        offset = (page - 1) * page_size
    
        df = con.execute(
            """
            SELECT facility_id,
                   facility_name,
                   Ward,
                   LGA,
                   State, *
            FROM read_parquet(?)
            LIMIT ? OFFSET ?
            """,
            [parquet_path, page_size, offset],
        ).pl()

        total = con.execute(
            "SELECT COUNT(*) AS total FROM read_parquet(?)",
            [parquet_path]
        ).fetchone()[0]

      

        # facility_id, name, Ward, LGA, State should come first in the DataFrame
        # df = df[['facility_id', 'facility_name', 'Ward', 'LGA', 'State'] + [col for col in df.columns if col not in ['facility_id', 'facility_name', 'Ward', 'LGA', 'State']]]

        return make_response(jsonify({"data": df.to_dicts(), "total": total}) , 200)
    
    def post(self):
        
        # get the connection URL for the database
        connection_url = Config.SQLALCHEMY_DATABASE_URI # .config["SQLALCHEMY_DATABASE_URI"]

        # create a duckdb connection 
        con = duckdb.connect(database=':memory:')
        con.execute("INSTALL postgres")
        con.execute("LOAD postgres")
        con.execute(f"ATTACH '{connection_url}' AS postgres_db (TYPE POSTGRES, READ_ONLY)")

        query = """
        CREATE OR REPLACE TABLE data_long AS
            SELECT
                ou.id AS organisation_unit_id,
                dv.data_element_id,
                de.name AS data_element,
                CASE de.period_type_id
                    WHEN 1 THEN strftime(dv.report_date, '%Y-%m-%d')
                    WHEN 2 THEN 'W' || lpad(weekofyear(dv.report_date)::VARCHAR, 2, '0') || ' ' || isoyear(dv.report_date)
                    WHEN 3 THEN strftime(dv.report_date, '%b %Y')
                    WHEN 4 THEN 'Q' || quarter(dv.report_date) || ' ' || year(dv.report_date)
                    WHEN 5 THEN year(dv.report_date)::VARCHAR
                    WHEN 6 THEN 'H' || (CASE WHEN month(dv.report_date) <= 6 THEN 1 ELSE 2 END) || ' ' || year(dv.report_date)
                END AS period,
                CASE de.period_type_id
                    WHEN 1 THEN CAST(dv.report_date AS DATE)
                    WHEN 2 THEN CAST(date_trunc('week',    dv.report_date) AS DATE)
                    WHEN 3 THEN CAST(date_trunc('month',   dv.report_date) AS DATE)
                    WHEN 4 THEN CAST(date_trunc('quarter', dv.report_date) AS DATE)
                    WHEN 5 THEN CAST(date_trunc('year',    dv.report_date) AS DATE)
                    WHEN 6 THEN make_date(year(dv.report_date), CASE WHEN month(dv.report_date) <= 6 THEN 1 ELSE 7 END, 1)
                END AS period_start,
                CASE de.period_type_id
                    WHEN 1 THEN CAST(dv.report_date AS DATE)
                    WHEN 2 THEN CAST(date_trunc('week',    dv.report_date) AS DATE) + INTERVAL 6 DAY
                    WHEN 3 THEN CAST(date_trunc('month',   dv.report_date) + INTERVAL 1 MONTH - INTERVAL 1 DAY AS DATE)
                    WHEN 4 THEN CAST(date_trunc('quarter', dv.report_date) + INTERVAL 3 MONTH - INTERVAL 1 DAY AS DATE)
                    WHEN 5 THEN CAST(date_trunc('year',    dv.report_date) + INTERVAL 1 YEAR  - INTERVAL 1 DAY AS DATE)
                    WHEN 6 THEN CAST(make_date(year(dv.report_date), CASE WHEN month(dv.report_date) <= 6 THEN 1 ELSE 7 END, 1)
                                    + INTERVAL 6 MONTH - INTERVAL 1 DAY AS DATE)
                END AS period_end,
                TRY_CAST(dv.value AS DOUBLE) AS value
            FROM postgres_db.data_value dv
            JOIN postgres_db.data_element de      ON de.id = dv.data_element_id
            JOIN postgres_db.organisation_unit ou ON ou.id = dv.organisation_unit_id;

        """
        con.execute(query)

        query = """
        CREATE OR REPLACE TABLE data_pivot AS
        PIVOT data_long
        ON data_element
        USING sum(value)
        GROUP BY organisation_unit_id, period, period_start, period_end;
        """
        con.execute(query)

        # query = """
        #   CREATE OR REPLACE TABLE data_pivot AS
        #     WITH joined AS (
        #         SELECT
        #             ou.id   AS organisation_unit_id,
        #             dv.report_date,
        #             CASE de.period_type_id
        #                     WHEN 1 THEN strftime(dv.report_date, '%Y-%m-%d')                      -- Daily:       2025-03-15
        #                     WHEN 2 THEN 'W' || lpad(weekofyear(dv.report_date)::VARCHAR, 2, '0')
        #                                     || ' ' || isoyear(dv.report_date)                     -- Weekly:      W11 2025
        #                     WHEN 3 THEN strftime(dv.report_date, '%b %Y')                         -- Monthly:     Mar 2025
        #                     WHEN 4 THEN 'Q' || quarter(dv.report_date)
        #                                     || ' ' || year(dv.report_date)                        -- Quarterly:   Q1 2025
        #                     WHEN 5 THEN year(dv.report_date)::VARCHAR                             -- Yearly:      2025
        #                     WHEN 6 THEN 'H' || (CASE WHEN month(dv.report_date) <= 6 THEN 1 ELSE 2 END)
        #                                     || ' ' || year(dv.report_date)                        -- Semi annual: H1 2025
        #                 END AS period,
        #                 CASE de.period_type_id
        #                     WHEN 1 THEN CAST(dv.report_date AS DATE)
        #                     WHEN 2 THEN CAST(date_trunc('week',    dv.report_date) AS DATE)
        #                     WHEN 3 THEN CAST(date_trunc('month',   dv.report_date) AS DATE)
        #                     WHEN 4 THEN CAST(date_trunc('quarter', dv.report_date) AS DATE)
        #                     WHEN 5 THEN CAST(date_trunc('year',    dv.report_date) AS DATE)
        #                     WHEN 6 THEN make_date(year(dv.report_date),
        #                                         CASE WHEN month(dv.report_date) <= 6 THEN 1 ELSE 7 END, 1)
        #                 END AS period_start,
        #                     CASE de.period_type_id
        #             WHEN 1 THEN CAST(dv.report_date AS DATE)
        #             WHEN 2 THEN CAST(date_trunc('week',    dv.report_date) AS DATE) + INTERVAL 6 DAY
        #             WHEN 3 THEN CAST(date_trunc('month',   dv.report_date) + INTERVAL 1 MONTH - INTERVAL 1 DAY AS DATE)
        #             WHEN 4 THEN CAST(date_trunc('quarter', dv.report_date) + INTERVAL 3 MONTH - INTERVAL 1 DAY AS DATE)
        #             WHEN 5 THEN CAST(date_trunc('year',    dv.report_date) + INTERVAL 1 YEAR  - INTERVAL 1 DAY AS DATE)
        #             WHEN 6 THEN CAST(make_date(year(dv.report_date),
        #                                     CASE WHEN month(dv.report_date) <= 6 THEN 1 ELSE 7 END, 1)
        #                             + INTERVAL 6 MONTH - INTERVAL 1 DAY AS DATE)
        #         END AS period_end,
        #             de.name AS data_element,
        #             dv.value
        #         FROM postgres_db.data_value dv
        #         JOIN postgres_db.data_element de      ON de.id = dv.data_element_id
        #         JOIN postgres_db.organisation_unit ou ON ou.id = dv.organisation_unit_id
        #     )
        #     PIVOT joined
        #     ON data_element
        #     USING sum(TRY_CAST(value AS DOUBLE))
        #     GROUP BY organisation_unit_id, report_date, period, period_start, period_end
        #             """
        # con.execute(query)

        query = """
        CREATE OR REPLACE TABLE indicator_components AS
            SELECT i.id AS indicator_id, 'numerator' AS part, b->>'value' AS data_element_id
            FROM postgres_db.indicator i,
                UNNEST(from_json(CAST(i.numerator AS VARCHAR), '["JSON"]')) AS t(b)
            WHERE b->>'type' = 'element'
            UNION ALL
            SELECT i.id, 'denominator', b->>'value'
            FROM postgres_db.indicator i,
                UNNEST(from_json(CAST(i.denominator AS VARCHAR), '["JSON"]')) AS t(b)
            WHERE b->>'type' = 'element';
                    """
        con.execute(query)


        query = """
        CREATE OR REPLACE TABLE indicator_values AS
        WITH parts AS (
            SELECT
                c.indicator_id,
                d.organisation_unit_id,
                d.period, d.period_start, d.period_end,
                sum(d.value) FILTER (WHERE c.part = 'numerator')   AS numerator,
                sum(d.value) FILTER (WHERE c.part = 'denominator') AS denominator
            FROM indicator_components c
            JOIN data_long d ON CAST(d.data_element_id AS VARCHAR) = c.data_element_id
            GROUP BY ALL
        )
        SELECT
            i.name AS indicator,
            p.organisation_unit_id, p.period, p.period_start, p.period_end,
            p.numerator, p.denominator,
            CASE WHEN p.denominator > 0
                THEN p.numerator / p.denominator * i.factor
            END AS value
        FROM parts p
        JOIN postgres_db.indicator i ON i.id = p.indicator_id
        WHERE i.status = 'Active';
        """
        con.execute(query)


        query = """
        CREATE OR REPLACE TABLE data_pivot_with_indicators AS
        WITH ind AS (
            PIVOT (
                SELECT organisation_unit_id, period, period_start, period_end, indicator, value
                FROM indicator_values
            )
            ON indicator
            USING max(value)
            GROUP BY organisation_unit_id, period, period_start, period_end
        )
        SELECT *
        FROM data_pivot
        FULL JOIN ind USING (organisation_unit_id, period, period_start, period_end);
        """
        con.execute(query)
        

        query = """
        CREATE OR REPLACE VIEW facility_hierarchy AS
        SELECT
            f.id    AS facility_id,
            f.name  AS facility_name,
            w.name  AS Ward,
            l.name  AS LGA,
            s.name  AS State
        FROM postgres_db.organisation_unit f
        JOIN postgres_db.organisation_unit_level fl
            ON fl.id = f.level_id
            AND fl.name = 'Facility'
        LEFT JOIN postgres_db.organisation_unit w ON w.id = f.parent_id   -- facility -> ward
        LEFT JOIN postgres_db.organisation_unit l ON l.id = w.parent_id   -- ward -> LGA
        LEFT JOIN postgres_db.organisation_unit s ON s.id = l.parent_id   -- LGA -> state
        ORDER BY s.name, l.name, w.name, f.name;"""
        con.execute(query)

        query = """
            SELECT
                h.facility_id,
                h.facility_name,
                h.Ward,
                h.LGA,
                h.State,
                p.* EXCLUDE (organisation_unit_id)
            FROM data_pivot_with_indicators p
            JOIN facility_hierarchy h
            ON h.facility_id = p.organisation_unit_id
        """

        df = con.execute(query).fetchdf()

        parquet_file_name = f"data_full.parquet" # filename
        parquet_path = f'{Config.PARQUET_PATH}{parquet_file_name}'

        # check if dataset already exists
        dataset = Dataset.query.filter_by(name="Full Analytics Dataset", user_id=current_user.id).first()

        if not dataset:
            # update the version of the existing dataset
            dataset = Dataset()
            dataset.name = "Full Analytics Dataset"
            dataset.description = "This dataset contains the full analytics data."
            dataset.user_id = current_user.id
            dataset.uid = str(uuid.uuid4())
            dataset.data_source_type_id = 34
            slug = Dataset.generate_unique_slug(dataset.name)
            dataset.slug = slug

            
            dataset.is_public = False
            

            db.session.add(dataset)
            db.session.commit()

        # convert data to parquet
        df.to_parquet(parquet_path, index=False)
        con.close()

        # # create a new version of the dataset based on the uploaded file
        dataset_files = DatasetFiles(dataset_id=dataset.id, file_path=parquet_file_name, version_code=datetime.date.today())
        dataset_files.rows = df.shape[0]
        db.session.add(dataset_files)
        db.session.commit()


        # get all the indicators from the database
        indicators = Indicator.query.all()  # Fetch all indicators from the database
        dataelements = DataElement.query.all()  # Fetch all data elements from the database
        # get the columns of the dataset and their data types
        dataset_columns = [{"name": col, "dtype": str(df[col].dtype)} for col in df.columns]
        for col in dataset_columns:
            # check if the colum is an indicator column (this is a placeholder comment, implement your logic if needed)
            if col["name"] in [indicator.name for indicator in indicators]:
                col["type"] = "indicator"
                # generate the SQL expression for the indicator column (if needed)
                indicator = next((ind for ind in indicators if ind.name == col["name"]), None)
                col['expression'] = indicator_to_sql(indicator)
                # col['dtype'] = 'number'
            else:
                # if col["name"] in [de.name for de in dataelements]:
                #     col['dtype'] = 'number'
                col["type"] = "non-indicator"
                col['expression'] = col["name"]

            dataset_column = Columns(dataset_file_id=dataset_files.id, name=col["name"], data_type=col["dtype"], type=col["type"], expression=col['expression'])
            db.session.add(dataset_column)
        db.session.commit()

        return {"message": "DataSetCreator POST is working", "data": df.to_json(orient="records", date_format="iso"), "parquet_file": parquet_path}, 200
    