from typing import Any, List, Optional, Dict, Union
from typing import List, Optional, Literal, Callable
from pydantic import BaseModel


class DimOption:
    """
    Represents a dimension option for chart metrics.
    Attributes:
        label (str): The label for the dimension.
        value (str): The value of the dimension.
        data_type (Optional[str]): The data type of the dimension, if applicable.
        optional (Any): Additional optional data related to the dimension.
    """
    
    def __init__(
        self,
        label: str,
        value: str,
        data_type: Optional[str] = None,
        optional: Any = None,
    ):
        self.label = label
        self.value = value
        self.data_type = data_type
        self.optional = optional


class FilterOption:
    def __init__(
        self,
        column: str,
        operator: str,
        value: Union[
            str, int, float, bool,
            List[str], List[int], List[float], List[bool],
            Dict[str, str]
        ],
        optional: Any = None,
    ):
        self.column = column
        self.operator = operator
        self.value = value
        self.optional = optional

    def to_dict(self) -> Dict[str, Any]:
        return {
            "column": self.column,
            "operator": self.operator,
            "value": self.value,
            "optional": self.optional
        }

class ChartMetric:
    def __init__(
        self,
        label: str,
        value: str,
        data_type: Optional[str] = None,
        aggregation: str = None,
        name: Optional[str] = None,
        chart_type: Optional[str] = None,
    ):
        self.data_type = data_type
        self.label = label
        self.value = value
        self.aggregation = aggregation
        self.name = name
        self.chart_type = chart_type

    def to_dict(self) -> Dict[str, Any]:
        return {
            "label": self.label,
            "value": self.value,
            "data_type": self.data_type,
            "aggregation": self.aggregation,
            "name": self.name,
            "chart_type": self.chart_type
        }

class ChartData:
    def __init__(
        self,
        columns: List[str],
        metrics: List[ChartMetric],
        data: Optional[Any] = None,
        labels: Optional[Any] = None,
        dataset_id: Optional[int] = None,
        filters: Optional[List[FilterOption]] = None,
        version: Optional[str] = None,
        metric_names: Optional[List[str]] = None,
    ):
        self.dataset_id = dataset_id
        self.columns = columns
        self.data = data
        self.labels = labels
        self.metrics = metrics
        self.filters = filters
        self.version = version
        self.metric_names = metric_names or []

    
    def to_dict(self) -> Dict[str, Any]:
        return {
            "dataset_id": self.dataset_id,
            "columns": self.columns,
            "data": self.data,
            "labels": self.labels,
            "metrics": [metric.to_dict() for metric in self.metrics] if self.metrics else [],
            "filters": [filter.to_dict() for filter in self.filters] if self.filters else [],
            "metric_names": self.metric_names
        }


class ChartType:
    def __init__(self, value: str, title: str):
        self.value = value
        self.title = title


class DatasetMetadata:
    def __init__(
        self,
        id: int,
        unique_values: Optional[Dict[str, List[Any]]] = None,
    ):
        self.id = id
        self.unique_values = unique_values



class ItemStyle():
    color: Optional[str] = None
    borderColor: Optional[str] = None
    borderWidth: Optional[int] = None

    def to_dict(self) -> Dict[str, Any]:
        return {
            "color": self.color,
            "borderColor": self.borderColor,
            "borderWidth": self.borderWidth
        }


class LineStyle():
    color: Optional[str] = None
    width: Optional[int] = None
    type: Optional[Literal['solid', 'dashed', 'dotted']] = None

    def to_dict(self) -> Dict[str, Any]:
        return {
            "color": self.color,
            "width": self.width,
            "type": self.type
        }


class SeriesItem():
    name: str
    data: List[float]
    type: Optional[str] = None  # If you want enum, can create EChartType Enum
    itemStyle: Optional[ItemStyle] = None
    lineStyle: Optional[LineStyle] = None


    def to_dict(self) -> Dict[str, Any]:
        return {
            "name": self.name,
            "data": self.data,
            "type": self.type,
            "itemStyle": self.itemStyle.to_dict() if self.itemStyle else None,
            "lineStyle": self.lineStyle.to_dict() if self.lineStyle else None
        }


class AxisLabel():
    formatter: Optional[Callable[[float], str]] = None
    fontFamily: Optional[str] = None
    rotate: Optional[int] = None
    fontSize: Optional[int] = None
    fontWeight: Optional[Literal['normal', 'bold', 'bolder', 'lighter']] = None
    fontStyle: Optional[Literal['normal', 'italic', 'oblique']] = None
    color: Optional[str] = None



    def to_dict(self) -> Dict[str, Any]:
        return {
            "formatter": self.formatter,
            "fontFamily": self.fontFamily,
            "rotate": self.rotate,
            "fontSize": self.fontSize,
            "fontWeight": self.fontWeight,
            "fontStyle": self.fontStyle,
            "color": self.color
        }


class ChartAxisObject():
    id: str
    type: Literal['value', 'category', 'time', 'log']
    name: str
    min: Optional[float] = None
    max: Optional[float] = None
    show: Optional[bool] = True
    interval: Optional[float] = None
    offset: Optional[int] = None
    startValue: Optional[float] = None
    position: Optional[Literal['left', 'right', 'top', 'bottom']] = None
    axisLabel: Optional[AxisLabel] = None


    def to_dict(self) -> Dict[str, Any]:
        return {
            "id": self.id,
            "type": self.type,
            "name": self.name,
            "min": self.min,
            "max": self.max,
            "show": self.show,
            "interval": self.interval,
            "offset": self.offset,
            "startValue": self.startValue,
            "position": self.position,
            "axisLabel": self.axisLabel.to_dict() if self.axisLabel else None
        }


class ChartTitleTextStyle():
    fontFamily: Optional[str] = None
    fontSize: Optional[int] = None
    fontWeight: Optional[Literal['normal', 'bold', 'bolder', 'lighter']] = None
    fontStyle: Optional[Literal['normal', 'italic', 'oblique']] = None
    color: Optional[str] = None



    def to_dict(self) -> Dict[str, Any]:
        return {
            "fontFamily": self.fontFamily,
            "fontSize": self.fontSize,
            "fontWeight": self.fontWeight,
            "fontStyle": self.fontStyle,
            "color": self.color
        }


class ChartTitleObject():
    show: bool = False
    textStyle: ChartTitleTextStyle = ChartTitleTextStyle()
    left: Optional[Literal['left', 'right', 'center']] = None
    text: Optional[str] = None

    def __init__(self, text: Optional[str] = None):
        self.text = text
        if text:
            self.show = True

    def to_dict(self) -> Dict[str, Any]:
        return {
            "show": self.show,
            "textStyle": self.textStyle.to_dict() if self.textStyle else None,
            "left": self.left if self.left else None,
            "text": self.text if self.text else None
        }


class ChartLegendItemStyle():
    color: Optional[str] = None
    fontFamily: Optional[str] = None
    fontSize: Optional[int] = None
    fontWeight: Optional[Literal['normal', 'bold', 'bolder', 'lighter']] = None
    fontStyle: Optional[Literal['normal', 'italic', 'oblique']] = None


    def to_dict(self) -> Dict[str, Any]:
        return {
            "color": self.color,
            "fontFamily": self.fontFamily,
            "fontSize": self.fontSize,
            "fontWeight": self.fontWeight,
            "fontStyle": self.fontStyle
        }


class ChartLegendObject():
    show: bool
    top: Optional[Literal['top', 'bottom', 'middle']] = None
    left: Optional[Literal['left', 'right', 'center']] = None
    orient: Optional[Literal['horizontal', 'vertical']] = None
    itemStyle: ChartLegendItemStyle


    def to_dict(self) -> Dict[str, Any]:
        return {
            "show": self.show,
            "itemStyle": self.itemStyle.to_dict(),
            "top": self.top,
            "left": self.left,
            "orient": self.orient
        }


class ChartObject():
    color: Optional[str] = None
    title: ChartTitleObject
    legend: Optional[ChartLegendObject] = None
    yAxis: List[ChartAxisObject]
    xAxis: List[ChartAxisObject]

    def __init__(
        self,
        title: ChartTitleObject,
        yAxis: Optional[List[ChartAxisObject]] = None,
        xAxis: Optional[List[ChartAxisObject]] = None,
        color: Optional[str] = None,
        legend: Optional[ChartLegendObject] = None,
    ):
        self.title = title
        self.yAxis = yAxis if yAxis is not None else []
        self.xAxis = xAxis if xAxis is not None else []
        self.color = color
        self.legend = legend


    def to_dict(self) -> Dict[str, Any]:
        return {
            "color": self.color,
            "title": self.title.to_dict(),
            "legend": self.legend.to_dict() if self.legend else None,
            "yAxis": [axis.to_dict() for axis in self.yAxis],
            "xAxis": [axis.to_dict() for axis in self.xAxis]
        }


class EChartData():
    categories: List[str]
    series: List[SeriesItem]
    font: Optional[str] = None
    toolboxEnabled: Optional[bool] = None
    formatYAxis: Optional[bool] = None
    chartObject: Optional[ChartObject] = None



    def to_dict(self) -> Dict[str, Any]:
        return {
            "categories": self.categories,
              "series": [
            item.to_dict() if hasattr(item, "to_dict") else item
            for item in self.series
        ],
            "font": self.font,
            "toolboxEnabled": self.toolboxEnabled,
            "formatYAxis": self.formatYAxis,
            "chartObject": self.chartObject.to_dict() if self.chartObject else None
        }