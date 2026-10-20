import json
import pandas as pd
import datetime


def to_dhis2_period(start_date, period_type):
    """
    Converts a start date and period type to the standard DHIS2 period format.
    
    Parameters:
    - start_date: str (YYYY-MM-DD), datetime.date, or datetime.datetime
    - period_type: str ('Daily', 'Weekly', 'Monthly', 'BiMonthly', 'Quarterly', 'SixMonthly', 'Yearly')
    """
    if isinstance(start_date, str):
        dt = datetime.datetime.strptime(start_date, "%Y-%m-%d")
    elif isinstance(start_date, (datetime.date, datetime.datetime)):
        dt = start_date
    else:
        raise ValueError("Unsupported date format. Use YYYY-MM-DD string or datetime object.")

    year = dt.year
    # period_type = period_type.strip().lower()

    if period_type == 1 : #'Daily':
        return dt.strftime("%Y%m%d")
    
    elif period_type == 2 : #'Weekly':
        # DHIS2 uses ISO week numbers (YYYYWn)
        iso_year, iso_week, _ = dt.isocalendar()
        return f"{iso_year}W{iso_week}"
    
    elif period_type == 3 : #'Monthly':
        return dt.strftime("%Y%m")
    
    elif period_type == 7 : #'Bimonthly':
        # Bi-monthly periods are formatted as YYYY01B (Jan-Feb), YYYY02B (Mar-Apr), etc.
        bimonth_num = (dt.month - 1) // 2 + 1
        return f"{year}0{bimonth_num}B"
    
    elif period_type == 4 : #'Quarterly':
        # Quarterly periods are formatted as YYYYQn
        quarter = (dt.month - 1) // 3 + 1
        return f"{year}Q{quarter}"
    
    elif period_type == 6 : #'SixMonthly':
        # Six-monthly periods are formatted as YYYYS1 (Jan-Jun) or YYYYS2 (Jul-Dec)
        semester = 1 if dt.month <= 6 else 2
        return f"{year}S{semester}"
    
    elif period_type == 5 : #'Yearly':
        return str(year)
    
    else:
        raise ValueError(f"Unsupported period type: {period_type}")

def get_dhis2_periods_range(start_date, end_date, period_type):
    """
    Generates a list of DHIS2 periods between start_date and end_date (inclusive)
    for a given period type.
    
    Parameters:
    - start_date: str (YYYY-MM-DD), datetime.date, or datetime.datetime
    - end_date: str (YYYY-MM-DD), datetime.date, or datetime.datetime
    - period_type: str ('Daily', 'Weekly', 'Monthly', 'BiMonthly', 'Quarterly', 'SixMonthly', 'Yearly')
    """
    def parse_date(d):
        if isinstance(d, str):
            return datetime.datetime.strptime(d, "%Y-%m-%d").date()
        elif isinstance(d, datetime.datetime):
            return d.date()
        elif isinstance(d, datetime.date):
            return d
        else:
            raise ValueError("Dates must be YYYY-MM-DD strings or date/datetime objects.")

    start = parse_date(start_date)
    end = parse_date(end_date)
    
    if start > end:
        return []

    periods = []
    current = start
    # period_type = period_type.strip().lower()

    if period_type == 1 : #'Daily'
        while current <= end:
            periods.append(to_dhis2_period(current, 1))
            current += datetime.timedelta(days=1)

    elif period_type == 2 : #'Weekly'
        # Move week by week using ISO calendar weeks
        while current <= end:
            periods.append(to_dhis2_period(current, 2))
            # Advance by 7 days
            current += datetime.timedelta(days=7)
            # Adjust to prevent getting stuck if moving across year boundaries
            if to_dhis2_period(current, 'weekly') == periods[-1]:
                current += datetime.timedelta(days=1)
        # Remove duplicates while maintaining order
        periods = list(dict.fromkeys(periods))

    elif period_type == 3 : #'Monthly'
        while current <= end:
            periods.append(to_dhis2_period(current, 3))
            # Move to the 1st of the next month
            if current.month == 12:
                current = datetime.date(current.year + 1, 1, 1)
            else:
                current = datetime.date(current.year, current.month + 1, 1)

    elif period_type == 7 : #'Bimonthly'
        while current <= end:
            periods.append(to_dhis2_period(current, 7))
            # Advance by 2 months
            month = current.month + 2
            year = current.year
            if month > 12:
                month -= 12
                year += 1
            current = datetime.date(year, month, 1)
        periods = list(dict.fromkeys(periods))

    elif period_type == 4 : #'Quarterly'
        while current <= end:
            periods.append(to_dhis2_period(current, 4))
            # Advance to the first day of next quarter
            month = current.month + 3
            year = current.year
            if month > 12:
                month -= 12
                year += 1
            current = datetime.date(year, month, 1)
        periods = list(dict.fromkeys(periods))

    elif period_type == 6 : #'SixMonthly'
        while current <= end:
            periods.append(to_dhis2_period(current, 6))
            month = current.month + 6
            year = current.year
            if month > 12:
                month -= 12
                year += 1
            current = datetime.date(year, month, 1)
        periods = list(dict.fromkeys(periods))

    elif period_type == 5 : #'Yearly'
        while current.year <= end.year:
            periods.append(to_dhis2_period(current, 5))
            current = datetime.date(current.year + 1, 1, 1)

    else:
        raise ValueError(f"Unsupported period type: {period_type}")

    return periods


def convert_dhis2_to_dataframe(data):
    """
    Loads a DHIS2 analytics JSON object and returns a structured pandas DataFrame
    complete with mapped organisation_unit_id and data_id columns in snake_case.
    """

    # 1. Parse standard DHIS2 analytics headers and rows
    if 'headers' in data and 'rows' in data:
        columns = [header['column'] for header in data['headers']]
        df = pd.DataFrame(data['rows'], columns=columns)
    else:
        df = pd.json_normalize(data)
        return df

    # Rename 'Organisation unit' -> 'organisation_unit' and 'Data' -> 'data' if they exist
    rename_dict = {}
    if 'Organisation unit' in df.columns:
        rename_dict['Organisation unit'] = 'organisation_unit'
    if 'Data' in df.columns:
        rename_dict['Data'] = 'data'
    df = df.rename(columns=rename_dict)

    # 2. Extract metadata mappings (ID -> Name) if available
    if 'metaData' in data and 'items' in data['metaData']:
        items = data['metaData']['items']
        name_to_id = {}
        for uid, info in items.items():
            if isinstance(info, dict) and 'name' in info:
                name_to_id[info['name']] = uid

        # 3. Map Organisation Unit IDs
        if 'organisation_unit' in df.columns:
            df['organisation_unit_id'] = df['organisation_unit'].map(name_to_id)
            cols = list(df.columns)
            org_idx = cols.index('organisation_unit')
            cols.insert(org_idx + 1, cols.pop(cols.index('organisation_unit_id')))
            df = df[cols]

        # 4. Map Data/Indicator IDs
        if 'data' in df.columns:
            df['data_id'] = df['data'].map(name_to_id)
            cols = list(df.columns)
            data_idx = cols.index('data')
            cols.insert(data_idx + 1, cols.pop(cols.index('data_id')))
            df = df[cols]

    return df

# def convert_dhis2_to_dataframe(data):
#     """
#     Loads a DHIS2 analytics JSON file and returns a structured pandas DataFrame
#     complete with mapped Organisation Unit IDs and Data/Indicator IDs.
#     """
    
#     # 1. Parse standard DHIS2 analytics headers and rows
#     if 'headers' in data and 'rows' in data:
#         columns = [header['column'] for header in data['headers']]
#         df = pd.DataFrame(data['rows'], columns=columns)
#     else:
#         df = pd.json_normalize(data)
#         return df
    
#     # 2. Extract metadata mappings (ID -> Name) if available
#     if 'metaData' in data and 'items' in data['metaData']:
#         items = data['metaData']['items']
#         name_to_id = {}
#         for uid, info in items.items():
#             if isinstance(info, dict) and 'name' in info:
#                 name_to_id[info['name']] = uid
        
#         # 3. Map Organisation Unit IDs
#         if 'Organisation unit' in df.columns:
#             df['Organisation unit ID'] = df['Organisation unit'].map(name_to_id)
#             cols = list(df.columns)
#             org_idx = cols.index('Organisation unit')
#             cols.insert(org_idx + 1, cols.pop(cols.index('Organisation unit ID')))
#             df = df[cols]
            
#         # 4. Map Data/Indicator IDs
#         if 'Data' in df.columns:
#             df['Data ID'] = df['Data'].map(name_to_id)
#             cols = list(df.columns)
#             data_idx = cols.index('Data')
#             cols.insert(data_idx + 1, cols.pop(cols.index('Data ID')))
#             df = df[cols]
            
#     return df


