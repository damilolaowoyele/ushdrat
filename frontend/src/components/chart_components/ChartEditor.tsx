import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Input,
  Button,
  Space,
  Row,
  Col,
  Select,
  Popover,
  message,
  Card,
  Dropdown,
  MenuProps,
  Collapse,
  FloatButton,
  TabsProps,
  Tabs,
  Tooltip,
} from 'antd';
import { DeleteOutlined, DownOutlined, PlusOutlined, RightOutlined } from '@ant-design/icons';
import { SketchPicker } from 'react-color';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { DatasetDetails } from '../../types/dataset';
import crudService from '../../api/crud';
import { Chart, ChartQueryData, ChartMetric, DatasetMetadata, DimOption } from '../../types/visualize';
import CustomDataSelect from '../../common/DimensionSelect';
import ChartSeriesObject from './ChartSeriesObject';
import MetricPopover from '../../common/MetricPopover';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheck, faDatabase, faDownload, faEye, faEyeSlash, faFilePdf, faFileText, faImage, faPen, faSave, faShield } from '@fortawesome/free-solid-svg-icons';
import 'echarts/theme/dark'; // <- important
import { chartTypeObjects, getChartTypeIcon } from '../../chart/chartObjects';
import { ChartTypeObject, EChartType, chartFonts, defaultChartFont } from '../../chart/chartConfig';
import ChartRenderer from './ChartRenderer';
import { EChartData } from '../../chart/chartOptionsFactory';
import ChartFilter from './ChartFilter';
import { httpApi } from '../../api/http.api';
import { backgroundColor } from '../../styles/styles';
import { dataURLtoBlob, initChartData, updateSeriesType } from '../../chart/chartFunctions'
import { getDatasetDetails } from '../../api/dataset.api';
import DatasetTree from '../../common/DatasetTree';
import ChartCustomize from './ChartCustomize';
import { useChartData } from '../../chart/chartDataHook';
import ChartTitle from './ChartTitle';
import ChartPalette from './ChartPalette';
import { readUser } from '../../services/localStorage.service';
import { useChart } from '../../chart/chartHook';
import useCustomNotification from '../CustomNotification';

const { Option } = Select;
const fontOptions = chartFonts;

 const defaultChart: Chart = {
    name: '',
    dataset_id: 0,
    data: {
      categories: [],
      font: defaultChartFont,
      series: [],
    },
    chart_type: [],
    dimensions: [],
    metrics: [],
    filters: [],
    options: {},
  };

interface EditorProps {
  // dataset?: DatasetDetails | null;
  base_chart?: Chart | null;
}

// const localStorageKey = 'chart-editor-config';

const ChartEditor: React.FC<EditorProps> = ({base_chart}) => {
 
  const chartRef = useRef<any>(null);
  const [chartTypeObject, setChartTypeObject] = useState<ChartTypeObject | null>(null);
  const [dataset, setDataset] = useState<DatasetDetails | null>(null);
  const [editingSeriesIndex, setEditingSeriesIndex] = useState<number | null>(null);
  const [seriesNameValue, setSeriesNameValue] = useState<string>('');
  const [datasetMetadata, setDatasetMetadata] = useState<DatasetMetadata | null>(null);
  const { eChartData,setEChartData, updateChartData, addChartItem, removeChartItem } = useChartData({
                                                      categories: [],
                                                      font: 'Geologica light',
                                                      series: []
                                                  });
  const [font, setFont] = useState(defaultChartFont);
  const [dimensions, setDimensions] = useState<DimOption[]>([]);
  const [newSeriesOpen, setNewSeriesOpen] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);
  const { chart, setChart, updateChart, addChart, removeChart } = useChart(base_chart ?? defaultChart);
  const [serverUpdate, setServerUpdate] = useState<boolean>(false);
  const [chartWindowOpen, setChartWindowOpen] = useState<boolean>(false);
  const [canAccessSecure, setCanAccessSecure] = useState<boolean>(false);
  const user = readUser();
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [chartData, setChartData] = useState<ChartQueryData | null>(null);
  // const [chartTitle, setChartTitle] = useState(chart?.name || '');

  const { openNotification, contextHolder } = useCustomNotification();

  const chartDataService = React.useMemo(() =>  crudService<ChartQueryData>("/api/v1/chart-data"), []);
  const chartService = React.useMemo(() => crudService<Chart>('/api/v1/charts'), []);

    const handleOpenChange = (newOpen: boolean) => {
    setNewSeriesOpen(newOpen);
  };

    useEffect(() => {
      setCanAccessSecure(false);
      if (user && user.id > 0) {
        setCanAccessSecure(true);
      }
    }, [user]);



  const shouldMetricControl = useMemo(() => {
    return (eChartData.series.length === 0 && (chartTypeObject?.chartSettings.series === "single" || chartTypeObject?.chartSettings.series === "multiple")) ||
    (chartTypeObject?.chartSettings.series === "multiple") || (chartTypeObject === null);
  }, [eChartData, chartTypeObject]); 

  // create a useeffect to track changes in chartobject.xAxis and update the categories


    //update chart.data once echartdata is changed
    useEffect(() => {
      if (eChartData) {
        updateChart(["data"], eChartData);
      }
    }, [eChartData]);

    useEffect(() => {
    
      if (base_chart && base_chart.data && base_chart.metrics && base_chart.dimensions) {
        setChart(base_chart);
        setEChartData(base_chart.data);

        // get the first metric's chart type
        const firstMetric = base_chart.metrics?.[0];
        if (firstMetric) {
          const chartTypeObject = chartTypeObjects.find((c) => c.type === firstMetric.chart_type);
          setChartTypeObject(chartTypeObject ?? null);
        }

        setFont(base_chart.options?.font || defaultChartFont);
      }

      if (base_chart?.dataset_id === undefined || base_chart?.dataset_id === null) {
        return;
      }
      else{
        getDatasetDetails(base_chart?.dataset_id)
            .then((data) => {
                setDataset(data);
                setDimensions(data.columns.map(col => ({ label: col.name, value: col.name, data_type: col.data_type })));
  
            })
            .catch((error) => {
                console.error('Error fetching dataset details:', error);
            });
          
          setServerUpdate(true);
      }
      

    }, [base_chart]);

    useEffect(() => {
      if (dataset){
        // Fetch dataset metadata if available
        httpApi.get(`/api/v1/chart-data?dataset_id=${dataset.id}&unique_values=true`)
          .then(response => {
            setDatasetMetadata(response.data);
          })
          .catch(error => {
            console.error('Error fetching dataset metadata:', error);
          });
      }
    }, [dataset]);


    useEffect(() => {
        if (dataset && dataset.id && chart.metrics && chart.metrics.length > 0 && serverUpdate) {
        // const dimensions = selectedDimension.map((item) => item.value);
        

        const chartData = {
          dataset_id: dataset.id,
          columns: chart.dimensions ? chart.dimensions.map((item) => item.value) as string[] : [],
          metrics: chart.metrics || [],
          // get the metric names from eChartData
          filters: chart.filters || [],

          //sende the series without data
          data: eChartData?.series?.map(({ data, ...rest }) => rest) || [],

        };
        chartDataService.create(chartData).then((response) => {

            setChartData(response);

            const updatedSeries = response.data.map(
              (
                item: { column_name: any; values: any; type: any; itemStyle: any },
                index: number
              ) => {
                // Try to find the corresponding series in eChartData by name or index
                const prevSeries =
                  eChartData?.series?.find(
                    (s) => s.name === item.column_name
                  );
                 // if not found, create a new series with default values
                if (!prevSeries) {
                  return {
                    name: item.column_name || `Series ${index + 1}`,
                    data: item.values || [],
                    type: item.type || 'bar',
                    itemStyle: item.itemStyle || {  },
                  };
                }else{
                   return {
                    ...prevSeries,
                      name: item.column_name || `Series ${index + 1}`,
                      data: item.values || [],
                      type: prevSeries?.type ??  'bar',
                    };
                }
          
              }
            );
            

            updateChartData(['series'], updatedSeries);

            loadXAxis(response.labels);

            setServerUpdate(false);
            
        }).catch((error) => {
            console.error('Error fetching chart data:', error);
            setServerUpdate(false);
        });
        }
    }, [dataset, chartDataService, chart]);



    const loadXAxis = (labels: any[]) => {

        if (labels && labels.length > 0) {
    
              // get the number of xAxis 
              const existingXAxis = eChartData?.chartObject?.xAxis || [];

             // get all the axis with position top and show true
              const topAxis = existingXAxis.filter((x) => x.position === 'top' && x.show);
              // remove all the top axis from existing xAxis
             const topColumns = topAxis.map((x) => x.id);
              // check if there is an xAxis with axisConfig secondary and get the labels for that axis

              let topLabel: any[] = [];
              let bottomAxisColumns: any[] = [];
              let topAxisLabels: any[] = [];

              if (topAxis.length > 0) {
                 bottomAxisColumns = labels.filter((l: any) => !topColumns.includes(l.column_name));

                 topLabel = labels.filter((l: any) => topColumns.includes(l.column_name));

                 topAxisLabels = topLabel[0].values.map((_: unknown, idx: number) =>
                    topLabel.map((col: { column_name: string; values: any[] }) => col.values[idx]).join(", ")
                  );
              }
              else{
                  bottomAxisColumns = labels;
              }

              const bottomAxisLabels = bottomAxisColumns[0].values.map((_: unknown, idx: number) =>
                bottomAxisColumns.map((col: { column_name: string; values: any[] }) => col.values[idx]).join(", ")
              );

              
              const bottomAxises = existingXAxis.filter((x) => x.position === 'bottom' && x.show);
              // get the axis with the id as the first bottom axis column

              let bottomAxis = null;
              if (bottomAxises.length > 0) {
                bottomAxis = bottomAxises.find((x) => x.id === bottomAxisColumns[0].column_name);
              }


              let firstTopAxis = null;
              if (topAxis.length > 0) {
                firstTopAxis = topAxis.find((x) => x.id === topLabel[0].column_name);
              }

              // ECharts dual xAxis config
              const xAxis = [
                {
                  id: bottomAxis ? bottomAxis.id : bottomAxisColumns[0].column_name,
                  name: bottomAxis ? bottomAxis.name : bottomAxisColumns[0].column_name,
                  type: "category" as const,
                  position: "bottom" as const,
                  show: true,
                  nameLocation: "middle",
                  axisType: 'xAxis',
                  nameTextStyle: { fontFamily: bottomAxis && bottomAxis.nameTextStyle.fontFamily ? bottomAxis.nameTextStyle.fontFamily : defaultChartFont, fontWeight: 'bold' },
                  nameGap: 30,
                  data: bottomAxisLabels,
                  axisTick: { alignWithLabel: true },
                  axisLabel: {
                    interval: 0,
                    rotate: bottomAxis && bottomAxis.axisLabel && bottomAxis.axisLabel.rotate !== undefined ? bottomAxis.axisLabel.rotate : 0,
                    //rotate: bottomAxis && bottomAxis.axisLabel && bottomAxis.axisLabel.rotate ? bottomAxis.axisLabel.rotate : bottomAxis && bottomAxis.axisLabel && bottomAxis.axisLabel.rotate === undefined ? bottomAxis.axisLabel.rotate : 45,
                    fontSize: bottomAxis && bottomAxis.axisLabel && bottomAxis.axisLabel.fontSize ? bottomAxis.axisLabel.fontSize : 10,
                    fontFamily: bottomAxis && bottomAxis.axisLabel && bottomAxis.axisLabel.fontFamily ? bottomAxis.axisLabel.fontFamily : defaultChartFont,
                    // formatter: (val: string) =>
                    //   String(val).length > 30 ? val.slice(0, 30) + "..." : val,
                  },
                },
                // add the remaining bottom axis columns if any
                ...bottomAxisColumns.slice(1).map((col: any) => ({
                  id: col.id ?? `${col.column_name}`,
                  name: col.column_name,
                  type: "category" as const,
                  nameTextStyle: { fontFamily: defaultChartFont, fontWeight: 'bold' },
                  show: false,
                
                })),
                ...(topAxisLabels.length
                  ? [
                      {
                        id: firstTopAxis?.id ?? topLabel[0].column_name,
                        name: firstTopAxis?.name ?? topLabel[0].column_name,
                        type: "category" as const,
                        position: "top" as const,
                        data: topAxisLabels,
                        axisType: 'xAxis',
                        nameLocation: "middle",
                        nameTextStyle: { fontFamily: firstTopAxis && firstTopAxis.nameTextStyle.fontFamily ? firstTopAxis.nameTextStyle.fontFamily : defaultChartFont, fontWeight: 'bold' },
                        nameGap: 30,
                        show: true,
                        axisTick: { show: false },
                          axisLine: {
                            show: true,              
                            lineStyle: {
                              color: "#000",  
                              width: 1       
                            }
                          },
                        axisLabel: {
                          interval: 0,
                          fontFamily: firstTopAxis && firstTopAxis.axisLabel && firstTopAxis.axisLabel.fontFamily ? firstTopAxis.axisLabel.fontFamily : defaultChartFont,
                          fontSize: firstTopAxis && firstTopAxis.axisLabel && firstTopAxis.axisLabel.fontSize ? firstTopAxis.axisLabel.fontSize : 10,
                          rotate: firstTopAxis && firstTopAxis.axisLabel && firstTopAxis.axisLabel.rotate ? firstTopAxis.axisLabel.rotate : 0,
                          formatter: (val: string) =>
                            String(val).length > 30 ? val.slice(0, 30) + "..." : val,
                        },
                      },
                    ]
                  : []),
              ];
          

                updateChartData(['categories'], bottomAxisLabels);

                updateChartData(['chartObject', 'xAxis'], xAxis);

            }
    }




    const saveChart = () => {
        setSaving(true);

        if (!chart.dataset_id) {
          return;
        }

        // get the thumbnail of the chart
        const chartInstance = chartRef.current?.getEchartsInstance();
        if (!chartInstance) return;

        const base64 = chartInstance.getDataURL({
          type: 'png',
          pixelRatio: 2,
          backgroundColor: '#fff'
        });

        // console.log('Base64:', base64);

        const imageBlob = dataURLtoBlob(base64); // <- safe conversion

        const formData = new FormData();
        formData.append('file', imageBlob, 'chart.png');
        

        const chartData: Chart = {
          // add id if chart already exists
          // add other properties of the chart before overwriting
          ...chart,
          id: chart ? chart.id : undefined,
          // name: chartTitle,
          dataset_id: chart.dataset_id,
          data: eChartData ?? {
            categories: [],
            title: '',
            font: font,
            legendEnabled: false,
            series: [],
          },
          dimensions: chart.dimensions || [],
          metrics: chart.metrics || [],
          filters: chart.filters || [],
          options: {
            // theme,
            font,
          },
          chart_type: eChartData?.series?.map((s) => s.type) as string[] || [],
        };

        formData.append('chart', JSON.stringify(chartData));


        chartService.postFile(formData).then((response) => {
          setChart(response);
          message.success('Chart saved successfully!');
            openNotification({
                  type: "success",
                  message: ("Chart saved successfully"),
                  description: ("Your chart has been saved."),
                });
                setSaving(false);

        }).catch((error) => {

          console.error('Error saving chart:', error);
          message.error('Failed to save chart');
          openNotification({
            type: "error",
            message: ("Failed to save chart"),
            description: ("There was an error saving your chart."),
          });
          setSaving(false);

        });

      }


    const exportAsImage = async (type: 'png' | 'pdf') => {
      const chartNode = document.querySelector('.echarts-for-react') as HTMLElement;
      if (!chartNode) return;
      const canvas = await html2canvas(chartNode);
      const image = canvas.toDataURL('image/png');

      if (type === 'png') {
        const link = document.createElement('a');
        link.download = 'chart.png';
        link.href = image;
        link.click();
      } else {
        const pdf = new jsPDF();
        pdf.addImage(image, 'PNG', 10, 10, 190, 100);
        pdf.save('chart.pdf');
      }
    };

    const renderColorPicker = (color: string, onChange: (c: string) => void) => (
      <Popover
        content={<SketchPicker color={color} onChangeComplete={(c) => onChange(c.hex)} />}
        trigger="click"
      >
        <div
          style={{
            width: 30,
            height: 30,
            backgroundColor: color,
            border: '1px solid var(--border-color)',
            borderRadius: 4,
            cursor: 'pointer',
          }}
        />
      </Popover>
    );



    const changeSeriesType = (index: number, type: EChartType) => {
      updateSeriesType(index, type, eChartData, updateChartData, updateChart, chart);
      return;
    };

const changeSeriesColor = (index: number, color: string) => {
   if (!eChartData) return;
    const updatedSeries = eChartData.series.map((s, i) => {
      if (i === index) {
        return {
          ...s,
          itemStyle: {
            ...s.itemStyle,
            color: color,
          },
        };
      }
      return s;
    });
    updateChartData(['series'], updatedSeries);
   
};

const dropdownMenuItems: MenuProps['items'] = [
    {
        key: 'export-png',
        label: 'PNG',
        icon: <FontAwesomeIcon icon={faImage}/>,
    },
    {
        key: 'export-pdf',
        label: 'PDF',
        icon: <FontAwesomeIcon icon={faFilePdf} />,
    },
    {
        key: 'export-json',
        label: 'JSON',
        icon: <FontAwesomeIcon icon={faFileText} />,
    },
];


const handleDropdownMenuClick: MenuProps['onClick'] = (info) => {
  switch (info.key) {
    case 'export-png':
      exportAsImage('png');
      break;
    case 'export-pdf':
      exportAsImage('pdf');
      break;
    // case 'export-json':
    //   exportJSON();
    //   break;

    // 'import-json' handled by Upload component itself
    default:
      break;
  }
};

const renderChartSettings = () => (
  <Space direction="vertical" style={{ width: '100%' }}>
    {eChartData?.series.length > 0 && (<>
    {chartTypeObject?.chartSettings.titleEnabled && (
            <Input value={eChartData?.chartObject?.title?.text || ''} 
            onChange={(e) => {
                //setChartTitle(e.target.value);
                updateChartData(['chartObject', 'title', 'text'], e.target.value);
              }} 
              // add view icon to the prefix and make it look like viewable when charttitle show is false
              prefix={
                eChartData?.chartObject?.title?.show === false ? (
                  <Tooltip title="Title is hidden. Click to show">
                    <FontAwesomeIcon icon={faEyeSlash} style={{ cursor: 'pointer' }} onClick={() => {
                      updateChartData(['chartObject', 'title', 'show'], true);
                    }}/>
                  </Tooltip>
                ) : (
                  <Tooltip title="Title is visible. Click to hide">
                  <FontAwesomeIcon icon={faEye} style={{ cursor: 'pointer' }} onClick={() => {
                    // toggle the title show
                    updateChartData(['chartObject', 'title', 'show'], false);
                  }}/>
                  </Tooltip>
                )
              }
              suffix={<ChartTitle children={<RightOutlined />} updateChartData={updateChartData} title={eChartData?.chartObject?.title} />}
            placeholder="Chart Title" />
    )}

     {chartTypeObject?.chartSettings.fontEnabled && (
            <Select value={font} onChange={(selectedFont)=>{
                setFont(selectedFont);
                // change the font in eChartData
                updateChartData(['font'], selectedFont);

            }} placeholder="Font Family" style={{ width: '100%' }} showSearch>
              {fontOptions.map((f) => (
                <Option key={f} value={f}>
                  {f}
                </Option>
              ))}
            </Select>
     )}

     {chartTypeObject?.chartSettings.colorPaletteEnabled && (

            <ChartPalette selected={eChartData.chartObject?.color} onChange={(selectedPalette) => {
                updateChartData(['chartObject', 'color'], selectedPalette);
            }}
            style={{width: '100%'}}
             />
          )}
             </>
          )}

     <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <label style={{ marginBottom: 0 }}>Series</label>
            {shouldMetricControl && (
            <Popover
                trigger={'click'}
                title={'Add Metric'}
                style={{padding: 5}}
                open={newSeriesOpen}
                placement="right"
                onOpenChange={handleOpenChange}
                content={
                <MetricPopover
                    options={dimensions}
                    is_update={false}
                    metrics={chart.metrics || []}
                    onChange={(option: any) => {
                        
                        if ((chart.metrics ?? []).some((item) => item.value === option.value && item.aggregation === option.aggregation)) {
                          return;
                        }

                        let initial = true;
                        if (chart.metrics?.length === 0) {
                            initial = true;
                        } else {
                            initial = false;
                        }

                        //setMetrics((prev) => [...(prev || []), option]);
                        updateChart(['metrics'], [...(chart.metrics || []), option]);
                        // add a new series to eChartData
                        addChartItem(['series'], {
                          name: `Series ${eChartData?.series?.length === undefined ? 0 + 1: eChartData?.series?.length + 1}`,
                          data: [],
                          type: option.chart_type,
                        })
          
                        // if metrics is one initchartdata, else add

                        if (initial) {
                          const chartObject = initChartData(option, setChartTypeObject);
                          updateChartData(['chartObject'], chartObject);

                        }else{
                          addChartItem(['chartObject', 'yAxis'], {
                            type: 'value',
                            name: option.name || option.label,
                            id: option.name || option.label,
                            nameLocation: 'middle',
                            show: false,
                            axisLabel: {
                                formatStyle: 'auto',
                                formatOptions: {'decimal': '0'}
                            }

                          });
                        }

                   
                        

                        setServerUpdate(true);

                        setNewSeriesOpen(false);
                    }}
                />
                }
            >
                <Button
                shape='circle'
                size='small'
                type='primary'
                >
                <PlusOutlined/>
                </Button>
            </Popover>
      )}
 </div>
          
        
  {eChartData?.series && eChartData?.series.length > 0 && (
   <Collapse
        accordion
        defaultActiveKey={eChartData?.series && eChartData.series.length > 0 ? ['0'] : []}
        style={{ marginBottom: 16 }}
        expandIconPosition="end"
        items={(eChartData?.series || []).map((s, i) => ({
            key: String(i),
            label: (
             <>
              <span style={{ display: 'flex', alignItems: 'center', width: '100%' }}>
               <span style={{
                maxWidth: 180,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                display: 'inline-block'
              }}>
                {s.name || `Series ${i + 1}`}
              </span>
                <Popover
                  content={
                    <Input
                      value={seriesNameValue}
                      onChange={e => setSeriesNameValue(e.target.value)}
                      addonAfter={
                        <FontAwesomeIcon icon={faCheck}
                          style={{ cursor: 'pointer' }}
                          onClick={e => {
                            e.stopPropagation();
                            // add name to metrics

                            updateChart(['metrics'], [
                              ...((chart.metrics ?? []).map((m, idx) =>
                                idx === i ? { ...m, name: seriesNameValue } : m
                              ))
                            ]);

                            updateChartData(['series', i, 'name'], seriesNameValue);

                            // setServerUpdate(true);
                            // close the popover
                            setEditingSeriesIndex(null);
                            setSeriesNameValue('');
                          }}
                        />
                      }
                      placeholder="Enter series name"
                    />
                  }
                  trigger="click"
                  open={editingSeriesIndex === i}
                  onOpenChange={open => {
                    if (open) {
                      setEditingSeriesIndex(i);
                      setSeriesNameValue(s.name || '');
                    } else {
                      setEditingSeriesIndex(null);
                    }
                  }}
                >
                  <FontAwesomeIcon
                    icon={faPen}
                    onClick={e => {
                      e.stopPropagation();
                    }}
                  />
                </Popover>
            </span>
              
             </>
            ),
            extra: (
            <Space>
                <span>
                {getChartTypeIcon(s.type ?? 'bar')}
                </span>
                <Button
                type="text"
                danger
                icon={<DeleteOutlined />}
                size="small"
                onClick={e => {
                    e.stopPropagation();
                    // remove the series from the eChartData
                    removeChartItem(['series'], i);
                    // remove the corresponding yAxis if exists
                    removeChartItem(['chartObject', 'yAxis'], i);
    

                    updateChart(
                      ['metrics'],
                      Array.isArray(chart.metrics)
                        ? chart.metrics.filter((_, idx) => idx !== i)
                        : []
                    );
                }}
                />
            </Space>
            ),
            children: (
            <ChartSeriesObject
                        key={i}
                        index={i}
                        series={s}
                        dimensions={dimensions}
                        metrics={chart.metrics ?? []}
                        updateChart={updateChart}
                        // setMetrics={setMetrics}
                        setServerUpdate={setServerUpdate}
                        changeSeriesType={changeSeriesType}
                        renderColorPicker={renderColorPicker}
                        changeSeriesColor={changeSeriesColor}
                        setEChartData={setEChartData}
                        setChartTypeObject={setChartTypeObject}
                        updateEChartData={updateChartData}
                        echartData={eChartData}
                    />
                    ),
                }))}
                />
              )}


          {chartTypeObject?.chartSettings.category && (
            <CustomDataSelect
              options={dimensions}
              selecteOptions={chart.dimensions}
              placeholder="Select Dimensions"
              title='Dimensions'
              multiple={true}
              onChange={(selected) => {
                 // Add selected item if not already in the list
                  const selectedArray = Array.isArray(selected) ? selected : [selected];
                    const normalized = selectedArray.map(item =>
                    typeof item === 'string' || typeof item === 'number'
                        ? { label: String(item), value: item }
                        : item
                    );
                    // Add only items not already in the list
                    const newItems = Array.isArray(chart.dimensions) ? [...chart.dimensions] : [];
                    normalized.forEach((item) => {
                    if (!newItems.some((i) => i.value === item.value)) {
                        newItems.push(item);
                    }
                    });
                    // add a new axis the xAxis of the chartObject in eChartData
                    const newXAxis = {
                        id: selected,
                        type: 'category',
                        name: selected,
                        axisTick: { alignWithLabel: true },
                        axisLabel: {
                          interval: 0,
                          rotate: 45,
                          fontSize: 10,
                          formatter: (val: string) =>
                            val.length > 40 ? val.slice(0, 40) + "..." : val,
                        },
                    };
                    

                    addChartItem(['chartObject', 'xAxis'], newXAxis);
                    // setSelectedDimension(newItems);
                    updateChart(['dimensions'], newItems);
                    setServerUpdate(true);
              }}

                onDelete={(value) => {
                    
                    // updateChart(['dimensions'], (prevDimensions: any[] = []) => prevDimensions.filter((item) => item.value !== value));
                    // setServerUpdate(true);

                    const newDimensions = (chart.dimensions ?? []).filter(item => item.value !== value);
                    updateChart(['dimensions'], newDimensions);
                    setServerUpdate(true);
                }}
                onUpdate={(value, oldValue) => {
                       const index = chart.dimensions?.findIndex(option => option.value === oldValue);

                        if (typeof index === 'number' && index !== -1 && chart.dimensions) {
                            const optionToUpdate = dimensions.find(option => option.value === value);
                            // Update the selectedDimension at the found index
                            if (optionToUpdate) {
                                const updatedDimension = { ...chart.dimensions[index], ...optionToUpdate };
                                const updatedDimensions = [...chart.dimensions];
                                updatedDimensions[index] = updatedDimension;
                                // console.log('Updated Dimension:', updatedDimension);
                                updateChart(['dimensions'], updatedDimensions);
                                setServerUpdate(true);
                            }
                
                        }
                }}
            />
          )}
        <ChartFilter 
          chartMetadata={datasetMetadata ?? undefined}
          columns={ dimensions} 
          filterOptions={chart.filters || []}
          updateChart={updateChart}
          // setFilterOptions={setFilterOptions}
          setServerUpdate={setServerUpdate}
          />
    </Space>
);

const renderChartCustomization = () => {
  return (
    <>
     <ChartCustomize eChartData={eChartData}  setEChartData={setEChartData} updateChartData={updateChartData} chartTypeObject={chartTypeObject} chart={chart} loadXAxisData={loadXAxis} chartData={chartData} />
    </>
  );
};

  const items: TabsProps['items'] = [
    {
      key: 'chart-data',
      label: <FontAwesomeIcon icon={faDatabase} />,
      children: <DatasetTree dataset={dataset} />,
    },
    {
      key: 'chart-settings',
      label: 'Visual',
      children: <> {renderChartSettings()} {renderChartCustomization()} </>,
    },
    // {
    //   key: 'chart- customization',
    //   label: 'Customize',
    //   children: renderChartCustomization(),
    // },
  ];


  return (
    <div style={{ padding: 0}}>
      {contextHolder}

        {!canAccessSecure && (
          <Tooltip title="Please log in to access this feature.">
            <FloatButton
              shape="circle"
              type="default"
              icon={<FontAwesomeIcon icon={faShield} />}
            />
          </Tooltip>
        )}

      <Row gutter={16}>
        <Col span={6}>
          <Tabs defaultActiveKey="chart-settings" items={items} type='card' />
        </Col>
        <Col span={18}>
        <Card 
        styles={{ body: { ...backgroundColor, padding: 0, paddingTop: 15 } }}
        extra={
             <Space>
              <Popover
                    title="Chart Name"
                    trigger="click"
                    open={popoverOpen}
                    onOpenChange={setPopoverOpen}
                    content={
                      <div style={{ width: 300 }}>
                        <Input
                          value={chart.name}
                          onChange={e => setChart((prev) => ({ ...prev, name: e.target.value }))}
                          placeholder="Chart name"
                          style={{ marginBottom: 8 }}
                          suffix = {
                             <Button
                          type="primary"
                          shape='circle'
                          size="small"
                          onClick={saveChart}
                          disabled={!chart.name || eChartData?.series?.length < 1 || saving}
                          block
                        >
                          <FontAwesomeIcon icon={faSave} /> 
                        </Button>
                          }
                        />
                       
                      </div>
                    }
                  >
                    <Button
                      type='primary'
                      onClick={() => setPopoverOpen(true)}
                      disabled={eChartData?.series?.length < 1 || saving}
                    >
                      <FontAwesomeIcon icon={faSave} /> Save
                    </Button>
                  </Popover>
            
                    <Dropdown
                        menu={{ items: dropdownMenuItems, onClick: handleDropdownMenuClick }}
                        trigger={['click']} >
                        
                        <Button icon={<FontAwesomeIcon icon={faDownload} />} disabled={eChartData?.series?.length < 1}>
                            Export <DownOutlined />
                    </Button>
            </Dropdown>
            </Space>
        } title={chart.name ? `Visual Designer - ${chart.name}` : 'Visual Designer'}>
           
        <div style={{ height: '70vh', padding:10, minHeight: '400px'  }} >
            <ChartRenderer
                chartRef={chartRef}
                data={eChartData ?? {
                  categories: [],
                  title: '',
                  font: defaultChartFont,
                  series: [],
                }}
                style={{ height: '100%' }}
                />
         </div>
          </Card>
         
  
       
            
        </Col>
      </Row>
    </div>
  );
};

export default ChartEditor;

