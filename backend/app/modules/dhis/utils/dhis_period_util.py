from datetime import datetime, timedelta, date
import calendar
from typing import Tuple
import re

class DHISPeriod:

    def get_daily_period(date_str: str) -> Tuple[datetime, datetime]:
        """
        Get the start and end date for a daily period.
        
        :param date_str: The period string in YYYYMMDD format.
        :return: A tuple containing the start and end date as datetime objects.
        """
        start_date = datetime.strptime(date_str, "%Y%m%d")
        end_date = start_date
        return start_date, end_date

    def get_weekly_period(week_str: str) -> Tuple[datetime, datetime]:
        """
        Get the start and end date for a weekly period.
        
        :param week_str: The period string in YYYYWn format.
        :return: A tuple containing the start and end date as datetime objects.
        """
        year = int(week_str[:4])
        week = int(week_str[5:])
        start_date = datetime.strptime(f'{year}-W{week - 1}-1', "%Y-W%W-%w").date()
        end_date = start_date + timedelta(days=6)
        return start_date, end_date

    def get_monthly_period(month_str: str) -> Tuple[datetime, datetime]:
        """
        Get the start and end date for a monthly period.
        
        :param month_str: The period string in YYYYMM format.
        :return: A tuple containing the start and end date as datetime objects.
        """
        year = int(month_str[:4])
        month = int(month_str[4:])
        start_date = datetime(year, month, 1)
        end_date = datetime(year, month, calendar.monthrange(year, month)[1])
        return start_date, end_date

    def get_quarterly_period(quarter_str: str) -> Tuple[datetime, datetime]:
        """
        Get the start and end date for a quarterly period.
        
        :param quarter_str: The period string in YYYYQn format.
        :return: A tuple containing the start and end date as datetime objects.
        """
        year = int(quarter_str[:4])
        quarter = int(quarter_str[5:])
        
        if quarter == 1:
            start_date = datetime(year, 1, 1)
            end_date = datetime(year, 3, 31)
        elif quarter == 2:
            start_date = datetime(year, 4, 1)
            end_date = datetime(year, 6, 30)
        elif quarter == 3:
            start_date = datetime(year, 7, 1)
            end_date = datetime(year, 9, 30)
        elif quarter == 4:
            start_date = datetime(year, 10, 1)
            end_date = datetime(year, 12, 31)
        else:
            raise ValueError("Invalid quarter")
        
        return start_date, end_date

    def get_semi_annual_period(semi_annual_str: str) -> Tuple[datetime, datetime]:
        """
        Get the start and end date for a semi-annual period.
        
        :param semi_annual_str: The period string in YYYYSn format.
        :return: A tuple containing the start and end date as datetime objects.
        """
        year = int(semi_annual_str[:4])
        semi_annual = int(semi_annual_str[5:])
        
        if semi_annual == 1:
            start_date = datetime(year, 1, 1)
            end_date = datetime(year, 6, 30)
        elif semi_annual == 2:
            start_date = datetime(year, 7, 1)
            end_date = datetime(year, 12, 31)
        else:
            raise ValueError("Invalid semi-annual")
        
        return start_date, end_date

    def get_semi_annual_from_april_period(semi_annual_str: str) -> Tuple[datetime, datetime]:
        """
        Get the start and end date for a semi-annual period starting from April.
        
        :param semi_annual_str: The period string in YYYYSApril format.
        :return: A tuple containing the start and end date as datetime objects.
        """
        year = int(semi_annual_str[:4])
        semi_annual = semi_annual_str[4:]
        
        if semi_annual == "SApril":
            start_date = datetime(year, 4, 1)
            end_date = datetime(year, 9, 30)
        elif semi_annual == "SOctober":
            start_date = datetime(year, 10, 1)
            end_date = datetime(year + 1, 3, 31)
        else:
            raise ValueError("Invalid semi-annual")
        
        return start_date, end_date

    def get_yearly_period(year_str: str) -> Tuple[datetime, datetime]:
        """
        Get the start and end date for a yearly period.
        
        :param year_str: The period string in YYYY format.
        :return: A tuple containing the start and end date as datetime objects.
        """
        year = int(year_str)
        start_date = datetime(year, 1, 1)
        end_date = datetime(year, 12, 31)
        return start_date, end_date

    def get_yearly_april_period(year_str: str) -> Tuple[datetime, datetime]:
        """
        Get the start and end date for a yearly period starting from April.
        
        :param year_str: The period string in YYYYApril format.
        :return: A tuple containing the start and end date as datetime objects.
        """
        year = int(year_str[:4])
        if year_str[4:] == "April":
            start_date = datetime(year, 4, 1)
            end_date = datetime(year + 1, 3, 31)
        else:
            raise ValueError("Invalid year")
        
        return start_date, end_date

    def get_yearly_october_period(year_str: str) -> Tuple[datetime, datetime]:
        """
        Get the start and end date for a yearly period starting from October.
        
        :param year_str: The period string in YYYYOctober format.
        :return: A tuple containing the start and end date as datetime objects.
        """
        year = int(year_str[:4])
        if year_str[4:] == "October":
            start_date = datetime(year, 10, 1)
            end_date = datetime(year + 1, 9, 30)
        else:
            raise ValueError("Invalid year")
        
        return start_date, end_date


    def get_yearly_july_period(year_str: str) -> Tuple[datetime, datetime]:
        """
        Get the start and end date for a yearly period starting from July.
        
        :param year_str: The period string in YYYYJuly format.
        :return: A tuple containing the start and end date as datetime objects.
        """
        year = int(year_str[:4])
        if year_str[4:] == "July":
            start_date = datetime(year, 7, 1)
            end_date = datetime(year + 1, 6, 30)
        else:
            raise ValueError("Invalid year")
        
        return start_date, end_date

    def get_current_date() -> datetime:
        """Returns the current date."""
        return datetime.today()

    def get_relative_periods(period: str) -> Tuple[datetime, datetime]:
        """
        Get the start and end dates for a given period string.
        
        :param period: The period string such as 'THIS_WEEK', 'LAST_MONTH', etc.
        :return: A tuple containing the start and end date as datetime objects.
        """
        today = get_current_date()

        if period == 'THIS_WEEK':
            start_date = today - timedelta(days=today.weekday())
            end_date = start_date + timedelta(days=6)
        
        elif period == 'LAST_WEEK':
            start_date = today - timedelta(days=today.weekday() + 7)
            end_date = start_date + timedelta(days=6)
        
        elif period == 'LAST_4_WEEKS':
            end_date = today - timedelta(days=today.weekday() + 1)
            start_date = end_date - timedelta(weeks=4) + timedelta(days=1)
        
        elif period == 'LAST_12_WEEKS':
            end_date = today - timedelta(days=today.weekday() + 1)
            start_date = end_date - timedelta(weeks=12) + timedelta(days=1)
        
        elif period == 'LAST_52_WEEKS':
            end_date = today - timedelta(days=today.weekday() + 1)
            start_date = end_date - timedelta(weeks=52) + timedelta(days=1)
        
        elif period == 'THIS_MONTH':
            start_date = today.replace(day=1)
            end_date = (start_date.replace(month=start_date.month + 1) - timedelta(days=1)) if start_date.month < 12 else start_date.replace(month=12, day=31)
        
        elif period == 'LAST_MONTH':
            first_day_of_this_month = today.replace(day=1)
            last_month = first_day_of_this_month - timedelta(days=1)
            start_date = last_month.replace(day=1)
            end_date = last_month
        
        elif period == 'THIS_BIMONTH':
            if today.month % 2 == 0:
                start_month = today.month - 1
            else:
                start_month = today.month
            start_date = today.replace(month=start_month, day=1)
            end_date = (start_date.replace(month=start_month + 2) - timedelta(days=1)) if start_month < 11 else start_date.replace(month=12, day=31)
        
        elif period == 'LAST_BIMONTH':
            if today.month % 2 == 0:
                start_month = today.month - 3
            else:
                start_month = today.month - 2
            if start_month < 1:
                start_date = today.replace(year=today.year - 1, month=12 + start_month, day=1)
            else:
                start_date = today.replace(month=start_month, day=1)
            end_date = (start_date.replace(month=start_date.month + 2) - timedelta(days=1)) if start_date.month < 11 else start_date.replace(month=12, day=31)
        
        elif period == 'THIS_QUARTER':
            quarter = (today.month - 1) // 3 + 1
            start_date = today.replace(month=(quarter - 1) * 3 + 1, day=1)
            end_date = start_date.replace(month=start_date.month + 3) - timedelta(days=1)
        
        elif period == 'LAST_QUARTER':
            quarter = (today.month - 1) // 3
            if quarter == 0:
                start_date = today.replace(year=today.year - 1, month=10, day=1)
                end_date = today.replace(year=today.year - 1, month=12, day=31)
            else:
                start_date = today.replace(month=(quarter - 1) * 3 + 1, day=1)
                end_date = start_date.replace(month=start_date.month + 3) - timedelta(days=1)
        
        elif period == 'THIS_SIX_MONTH':
            if today.month <= 6:
                start_date = today.replace(month=1, day=1)
                end_date = today.replace(month=6, day=30)
            else:
                start_date = today.replace(month=7, day=1)
                end_date = today.replace(month=12, day=31)
        
        elif period == 'LAST_SIX_MONTH':
            if today.month <= 6:
                start_date = today.replace(year=today.year - 1, month=7, day=1)
                end_date = today.replace(year=today.year - 1, month=12, day=31)
            else:
                start_date = today.replace(month=1, day=1)
                end_date = today.replace(month=6, day=30)
        
        elif period == 'MONTHS_THIS_YEAR':
            start_date = today.replace(month=1, day=1)
            end_date = today.replace(month=12, day=31)
        
        elif period == 'QUARTERS_THIS_YEAR':
            start_date = today.replace(month=1, day=1)
            end_date = today.replace(month=12, day=31)
        
        elif period == 'THIS_YEAR':
            start_date = today.replace(month=1, day=1)
            end_date = today.replace(month=12, day=31)
        
        elif period == 'MONTHS_LAST_YEAR':
            start_date = today.replace(year=today.year - 1, month=1, day=1)
            end_date = today.replace(year=today.year - 1, month=12, day=31)
        
        elif period == 'QUARTERS_LAST_YEAR':
            start_date = today.replace(year=today.year - 1, month=1, day=1)
            end_date = today.replace(year=today.year - 1, month=12, day=31)
        
        elif period == 'LAST_YEAR':
            start_date = today.replace(year=today.year - 1, month=1, day=1)
            end_date = today.replace(year=today.year - 1, month=12, day=31)
        
        elif period == 'LAST_5_YEARS':
            start_date = today.replace(year=today.year - 5, month=1, day=1)
            end_date = today.replace(month=12, day=31)
        
        elif period == 'LAST_12_MONTHS':
            end_date = today.replace(day=1) - timedelta(days=1)
            start_date = (end_date.replace(day=1) - timedelta(days=1)).replace(day=1) - timedelta(days=(12 * 30))
        
        elif period == 'LAST_3_MONTHS':
            end_date = today.replace(day=1) - timedelta(days=1)
            start_date = end_date.replace(month=end_date.month - 2 if end_date.month > 2 else end_date.month + 10, day=1)
        
        elif period == 'LAST_6_BIMONTHS':
            end_date = today.replace(day=1) - timedelta(days=1)
            start_date = end_date.replace(month=end_date.month - 10 if end_date.month > 6 else end_date.month + 2, day=1)
        
        elif period == 'LAST_4_QUARTERS':
            end_date = today.replace(day=1) - timedelta(days=1)
            start_date = end_date.replace(month=end_date.month - 9 if end_date.month > 3 else end_date.month + 3, day=1)
        
        elif period == 'LAST_2_SIXMONTHS':
            end_date = today.replace(day=1) - timedelta(days=1)
            start_date = end_date.replace(month=end_date.month - 5 if end_date.month > 6 else end_date.month + 6, day=1)
        
        elif period == 'THIS_FINANCIAL_YEAR':
            if today.month >= 7:
                start_date = today.replace(month=7, day=1)
                end_date = today.replace(year=today.year + 1, month=6, day=30)
            else:
                start_date = today.replace(year=today.year - 1, month=7, day=1)
                end_date = today.replace(month=6, day=30)
        
        elif period == 'LAST_FINANCIAL_YEAR':
            if today.month >= 7:
                start_date = today.replace(year=today.year - 1, month=7, day=1)
                end_date = today.replace(month=6, day=30)
            else:
                start_date = today.replace(year=today.year - 2, month=7, day=1)
                end_date = today.replace(year=today.year - 1, month=6, day=30)
        
        elif period == 'LAST_5_FINANCIAL_YEARS':
            if today.month >= 7:
                start_date = today.replace(year=today.year - 5, month=7, day=1)
                end_date = today.replace(year=today.year - 1, month=6, day=30)
            else:
                start_date = today.replace(year=today.year - 6, month=7, day=1)
                end_date = today.replace(year=today.year - 1, month=6, day=30)


    def get_period(period_str: str) -> Tuple[datetime, datetime]:
        """
        Get the start and end date for a given DHIS2 period string.
        
        :param period_str: The period string in various formats (YYYYMMDD, YYYYWn, YYYYMM, YYYYQn, YYYY).
        :return: A tuple containing the start and end date as datetime objects.
        """
        if len(period_str) == 8:  # Daily
            return DHISPeriod.get_daily_period(period_str)
        elif len(period_str) == 7 and period_str[4] == 'W':  # Weekly
            return DHISPeriod.get_weekly_period(period_str)
        elif len(period_str) == 6 and period_str[4] != 'Q':  # Monthly
            return DHISPeriod.get_monthly_period(period_str)
        elif len(period_str) == 6 and period_str[4] == 'Q':  # Quarterly
            return DHISPeriod.get_quarterly_period(period_str)
        elif len(period_str) == 4:  # Yearly
            return DHISPeriod.get_yearly_period(period_str)
        else:
            raise ValueError("Invalid period format")


    def dhis2_period_to_dates(period_id: str):
        """
        Convert a DHIS2 period ID into its corresponding start and end dates.
        Supports most DHIS2 period formats.
        """

        # --- Daily ---
        if re.fullmatch(r"\d{8}", period_id):
            y, m, d = int(period_id[:4]), int(period_id[4:6]), int(period_id[6:])
            return date(y, m, d), date(y, m, d)

        # --- Weekly (ISO) ---
        if re.fullmatch(r"\d{4}W\d{1,2}", period_id):
            y, w = map(int, period_id.replace("W", " ").split())
            start = date.fromisocalendar(y, w, 1)
            end = date.fromisocalendar(y, w, 7)
            return start, end

        # --- BiWeekly ---
        if re.fullmatch(r"\d{4}BiW\d{1,2}", period_id):
            y, biw = map(int, re.findall(r"\d+", period_id))
            week = (biw - 1) * 2 + 1
            start = date.fromisocalendar(y, week, 1)
            end = date.fromisocalendar(y, week + 1, 7)
            return start, end

        # --- Monthly ---
        if re.fullmatch(r"\d{6}", period_id):
            y, m = int(period_id[:4]), int(period_id[4:])
            last_day = calendar.monthrange(y, m)[1]
            return date(y, m, 1), date(y, m, last_day)

        # --- BiMonthly ---
        if re.fullmatch(r"\d{6}B", period_id):
            y, m = int(period_id[:4]), int(period_id[4:6])
            end_month = m + 1
            end_day = calendar.monthrange(y, end_month)[1]
            return date(y, m, 1), date(y, end_month, end_day)

        # --- Quarterly ---
        if re.fullmatch(r"\d{4}Q[1-4]", period_id):
            y, q = int(period_id[:4]), int(period_id[-1])
            start_month = (q - 1) * 3 + 1
            end_month = start_month + 2
            end_day = calendar.monthrange(y, end_month)[1]
            return date(y, start_month, 1), date(y, end_month, end_day)

        # --- SixMonthly (Jan–Jun / Jul–Dec) ---
        if re.fullmatch(r"\d{4}S[1-2]", period_id):
            y = int(period_id[:4])
            if period_id.endswith("S1"):
                return date(y, 1, 1), date(y, 6, 30)
            else:
                return date(y, 7, 1), date(y, 12, 31)

        # --- SixMonthlyApril (Apr–Sep / Oct–Mar) ---
        if re.fullmatch(r"\d{4}AprilS[1-2]", period_id):
            y = int(period_id[:4])
            if period_id.endswith("S1"):
                return date(y, 4, 1), date(y, 9, 30)
            else:
                return date(y, 10, 1), date(y + 1, 3, 31)

        # --- Yearly ---
        if re.fullmatch(r"\d{4}", period_id):
            y = int(period_id)
            return date(y, 1, 1), date(y, 12, 31)

        # --- FinancialApril ---
        if re.fullmatch(r"\d{4}April", period_id):
            y = int(period_id[:4])
            return date(y, 4, 1), date(y + 1, 3, 31)

        # --- FinancialJuly ---
        if re.fullmatch(r"\d{4}July", period_id):
            y = int(period_id[:4])
            return date(y, 7, 1), date(y + 1, 6, 30)

        # --- FinancialOct ---
        if re.fullmatch(r"\d{4}Oct", period_id):
            y = int(period_id[:4])
            return date(y, 10, 1), date(y + 1, 9, 30)

        # --- FinancialNov ---
        if re.fullmatch(r"\d{4}Nov", period_id):
            y = int(period_id[:4])
            return date(y, 11, 1), date(y + 1, 10, 31)

        raise ValueError(f"Unsupported DHIS2 period format: {period_id}")
    

    def get_periods_between(start_date_str: str, end_date_str: str, period_type: str = 'Monthly'):
        """
        Get a list of DHIS2 period IDs between two dates for a specified period type.
        
        :param start_date_str: The start date in YYYY-MM-DD format.
        :param end_date_str: The end date in YYYY-MM-DD format.
        :param period_type: The type of period ('Daily', 'Weekly', 'Monthly', 'Quarterly', 'Yearly').
        :return: A list of DHIS2 period IDs.
        """
        start_date = datetime.strptime(start_date_str, "%Y-%m-%d").date()
        end_date = datetime.strptime(end_date_str, "%Y-%m-%d").date()
        
        periods = []
        
        if period_type == 'Daily':
            current_date = start_date
            while current_date <= end_date:
                periods.append(current_date.strftime("%Y%m%d"))
                current_date += timedelta(days=1)
        
        elif period_type == 'Weekly':
            current_date = start_date
            while current_date <= end_date:
                year, week, _ = current_date.isocalendar()
                period_id = f"{year}W{week}"
                if period_id not in periods:
                    periods.append(period_id)
                current_date += timedelta(days=7 - current_date.weekday())
        
        elif period_type == 'Monthly':
            current_date = start_date.replace(day=1)
            while current_date <= end_date:
                periods.append(current_date.strftime("%Y%m"))
                if current_date.month == 12:
                    current_date = current_date.replace(year=current_date.year + 1, month=1)
                else:
                    current_date = current_date.replace(month=current_date.month + 1)
        
        elif period_type == 'Quarterly':
            current_date = start_date
            while current_date <= end_date:
                quarter = (current_date.month - 1) // 3 + 1
                period_id = f"{current_date.year}Q{quarter}"
                if period_id not in periods:
                    periods.append(period_id)
                next_month = ((quarter - 1) * 3 + 4)
                if next_month > 12:
                    current_date = current_date.replace(year=current_date.year + 1, month=1)
                else:
                    current_date = current_date.replace(month=next_month)
        
        elif period_type == 'Yearly':
            current_year = start_date.year
            end_year = end_date.year
            while current_year <= end_year:
                periods.append(str(current_year))
                current_year += 1

        elif period_type == 'FinancialApril':
            current_year = start_date.year
            if start_date.month < 4:
                current_year -= 1
            end_year = end_date.year
            if end_date.month >= 4:
                end_year += 1
            while current_year < end_year:
                periods.append(f"{current_year}April")
                current_year += 1

        elif period_type == 'FinancialJuly':
            current_year = start_date.year
            if start_date.month < 7:
                current_year -= 1
            end_year = end_date.year
            if end_date.month >= 7:
                end_year += 1
            while current_year < end_year:
                periods.append(f"{current_year}July")
                current_year += 1


        elif period_type == 'FinancialOct':
            current_year = start_date.year
            if start_date.month < 10:
                current_year -= 1
            end_year = end_date.year
            if end_date.month >= 10:
                end_year += 1
            while current_year < end_year:
                periods.append(f"{current_year}Oct")
                current_year += 1

        elif period_type == "BiMonthly":
            current_date = start_date.replace(day=1)
            while current_date <= end_date:
                periods.append(current_date.strftime("%Y%m") + "B")
                if current_date.month >= 11:
                    current_date = current_date.replace(year=current_date.year + 1, month=1)
                else:
                    current_date = current_date.replace(month=current_date.month + 2)

        elif period_type == "SixMonthly":
            current_date = start_date
            while current_date <= end_date:
                semi_annual = 1 if current_date.month <= 6 else 2
                period_id = f"{current_date.year}S{semi_annual}"
                if period_id not in periods:
                    periods.append(period_id)
                if semi_annual == 1:
                    current_date = current_date.replace(month=7)
                else:
                    current_date = current_date.replace(year=current_date.year + 1, month=1)

        elif period_type == "SixMonthlyApril":
            current_date = start_date
            while current_date <= end_date:
                if 4 <= current_date.month <= 9:
                    period_id = f"{current_date.year}AprilS1"
                    next_month = 10
                else:
                    period_id = f"{current_date.year}AprilS2"
                    next_month = 4
                    current_date = current_date.replace(year=current_date.year + 1)
                if period_id not in periods:
                    periods.append(period_id)
                current_date = current_date.replace(month=next_month)

        elif period_type == "SixMonthlyNovember":
            current_date = start_date
            while current_date <= end_date:
                if 11 <= current_date.month <= 4 or (current_date.month == 4 and current_date.day == 1):
                    period_id = f"{current_date.year}NovS1"
                    next_month = 5
                else:
                    period_id = f"{current_date.year}NovS2"
                    next_month = 11
                    current_date = current_date.replace(year=current_date.year + 1)
                if period_id not in periods:
                    periods.append(period_id)
                current_date = current_date.replace(month=next_month)

        elif period_type == "BiWeekly":
            current_date = start_date
            while current_date <= end_date:
                year = current_date.year
                week = (current_date.isocalendar()[1] + 1) // 2
                period_id = f"{year}BiW{week}"
                if period_id not in periods:
                    periods.append(period_id)
                current_date += timedelta(days=14 - current_date.weekday())

        elif period_type == "WeeklyStartingWednesday":
            current_date = start_date
            while current_date <= end_date:
                year, week, _ = current_date.isocalendar()
                period_id = f"{year}W{week}"
                if period_id not in periods:
                    periods.append(period_id)
                current_date += timedelta(days=7) - ((current_date.weekday() - 2) % 7)

        elif period_type == "WeeklyStartingSaturday":
            current_date = start_date
            while current_date <= end_date:
                year, week, _ = current_date.isocalendar()
                period_id = f"{year}W{week}"
                if period_id not in periods:
                    periods.append(period_id)
                current_date += timedelta(days=7) - ((current_date.weekday() - 5) % 7)
        
        elif period_type == "WeeklyStartingSunday":
            current_date = start_date
            while current_date <= end_date:
                year, week, _ = current_date.isocalendar()
                period_id = f"{year}W{week}"
                if period_id not in periods:
                    periods.append(period_id)
                current_date += timedelta(days=7) - (current_date.weekday() % 7)

        elif period_type == "WeeklyStartingThursday":
            current_date = start_date
            while current_date <= end_date:
                year, week, _ = current_date.isocalendar()
                period_id = f"{year}W{week}"
                if period_id not in periods:
                    periods.append(period_id)
                current_date += timedelta(days=7) - ((current_date.weekday() - 3) % 7)

        
        else:
            raise ValueError("Unsupported period type")
        

        return periods
