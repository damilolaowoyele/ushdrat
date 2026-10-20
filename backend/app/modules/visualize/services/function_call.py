chart_types = ["bar", "line", "pie", "scatter"]
aggregation_types = ["sum", "avg", "count", "min", "max"]
def setup_tools(columns):
    
    tools = [
                {
                    "type": "function",
                    "function": {
                        "name": "create_chart",
                        "description": "Creates a new chart, plot a new chart from dataset example can you create a bar chart of sum of x by y",
                        "parameters": {
                            "type": "object",
                            "properties": {
                                "chart_type": {"type": "string", "enum": chart_types},
                                "aggregation": {"type": "string", "enum": aggregation_types},
                                "metrics": {
                                "type": "string",
                                "description": "the column to be used as a metric, eg 'count(Year)'",
                                 "enum": columns,
                                "items": {
                                    "type": "string",
                                    "enum": columns
                                    }
                                },
                                "columns": {
                                    "type": "string",
                                    "description": "the column to be used as categories for the chart",
                                     "enum": columns,
                                    "items": {
                                        "type": "string",
                                        "enum": columns
                                    }
                                },
                                "title": {"type": "string"}
                            },
                            "required": [ "columns", "chart_type", "title", "aggregation", "metrics"],
                            "additionalProperties": False,
                        },
                    },
                },
                    {
                        "type": "function",
                        "description": "Changes the type of an existing chart.",
                        "function": {
                            "name": "change_chart_type",
                            "parameters": {
                                "type": "object",
                                "properties": {
                                    "new_type": {"type": "string", "enum": chart_types},
                                    "series": {"type": "integer", "default": 0}
                                },
                                "required": [ "new_type"],
                                "additionalProperties": False,
                            },
                        },
                    },
                    {
                        "type": "function",
                        "description": "Adds a filter to an existing chart.",
                        "function": {
                            "name": "add_chart_filter",
                            "parameters": {
                            "type": "object",
                            "properties": {
                                "filters": {
                                "type": "array",
                                "items": {
                                    "type": "object",
                                    "properties": {
                                    "column": { "type": "string" },
                                    "operator": { "type": "string" },
                                    "value": { "type": "string" }
                                    },
                                    "required": ["column", "operator", "value"],
                                    "additionalProperties": False
                                },
                                "description": "A list of filter objects to apply. Each filter must specify a column, operator, and value."
                                }
                            },
                            "required": ["filters"],
                            "additionalProperties": False
                            }
                        }
                    },
                    {
                        "type": "function",
                        "description": "Describes the structure and properties of a dataset.",
                        "function": {
                            "name": "describe_dataset",
                            "parameters": {
                                "type": "object",
                                "properties": {
                                },
                                "required": [],
                                "additionalProperties": False,
                            },
                        },
                    },
                     {
                        "type": "function",
                        "description": "Get insights from the data presented in a chart.",
                        "function": {
                            "name": "describe_chart",
                            "parameters": {
                                "type": "object",
                                "properties": {
                                },
                                "required": [],
                                "additionalProperties": False,
                            },
                        },
                    }
                ]
    return tools

