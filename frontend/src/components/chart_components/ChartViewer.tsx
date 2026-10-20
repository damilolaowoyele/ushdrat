import React, { useEffect, useRef, useState } from 'react';
import {
  Button,
  Space,
  Row,
  Col,
  Card,
  Dropdown,
  MenuProps,
} from 'antd';
import { DownOutlined } from '@ant-design/icons';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import crudService from '../../api/crud';
import { Chart, ChartQueryData, ChartMetric, FilterOption, DatasetMetadata, DimOption } from '../../types/visualize';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faDownload, faFilePdf, faFileText, faFilter, faImage, faPen } from '@fortawesome/free-solid-svg-icons';
import 'echarts/theme/dark'; // <- important
import { defaultChartFont } from '../../chart/chartConfig';
import ChartRenderer from './ChartRenderer';
import { EChartData } from '../../chart/chartOptionsFactory';
import { backgroundColor, btnColorLight } from '../../styles/styles';
import ChartFilter from './ChartFilter';
import { httpApi } from '../../api/http.api';
import { getDatasetDetails } from '../../api/dataset.api';
import { useChart } from '../../chart/chartHook';
import { Dataset, DatasetDetails } from '../../types/dataset';
import { useChartData } from '../../chart/chartDataHook';
const { useNavigate } = require('react-router-dom');


interface ChartViewerProps {
  base_chart: Chart;
}

const ChartViewer: React.FC<ChartViewerProps> = ({base_chart}) => {
 
  const chartRef = useRef<any>(null);
  // const [eChartData, setEChartData] = useState<EChartData | null>({
  //                                                   categories: [],
  //                                                   font: 'Geologica light',
  //                                                   series: []
  //                                               });
  const { eChartData,setEChartData, updateChartData, addChartItem, removeChartItem } = useChartData({
                                                        categories: [],
                                                        font: 'Geologica light',
                                                        series: []
                                                    });
  const [selectedDimension, setSelectedDimension] = useState<ChartMetric[]>();
  const [filterOptions, setFilterOptions] = useState<FilterOption[]>([]);
  const [datasetMetadata, setDatasetMetadata] = useState<DatasetMetadata | null>(null);
  const [dimensions, setDimensions] = useState<DimOption[]>([]);
  const [filterColVisible, setFilterColVisible] = useState(true);
  const [chartViewSpan, setChartViewSpan] = useState(20);
  const chartDataService = React.useMemo(() =>  crudService<ChartQueryData>("/api/v1/chart-data"), []);
   const { chart, updateChart } = useChart(base_chart);
   const [dataset, setDataset] = useState<DatasetDetails | null>(null);
  const navigate = useNavigate();

      useEffect(() => {
          if (chart && chart.dataset_id) {
              getDatasetDetails(chart.dataset_id)
                  .then((data) => {
                    setDataset(data);
                    const initialDimensions = data.columns.map(col => ({ label: col.name, value: col.name, data_type: col.data_type }));
                      setDimensions(initialDimensions);
                  })
                  .catch((error) => {
                      console.error('Error fetching dataset:', error);
                  });
          }
      }, [chart]);

      useEffect(() => {
        if (filterColVisible) {
          setChartViewSpan(20);
        } else {
          setChartViewSpan(24);
        }
      }, [filterColVisible]);

  
  useEffect(() => {
    if (chart && chart.dataset_id) {
      // Fetch dataset metadata if available
      httpApi.get(`/api/v1/chart-data?dataset_id=${chart.dataset_id}&unique_values=true`)
        .then(response => {
          setDatasetMetadata(response.data);
        })
        .catch(error => {
          console.error('Error fetching dataset metadata:', error);
        });
    }
  }, [chart]);


  useEffect(() => {
    if (chart && chart.id) {
        setEChartData(chart.data);
        // setFont(chart.data.font || defaultChartFont);
        setSelectedDimension(chart.dimensions || []);
        setFilterOptions(chart.filters || []);

    }
  }, [chart]);



  // get data from the api
    useEffect(() => {
        if (filterOptions.length > 0 || ( selectedDimension !== undefined && selectedDimension?.length > 0) ) {
        // const dimensions = selectedDimension.map((item) => item.value);
        const chartData = {
          dataset_id: chart.dataset_id,
          columns: selectedDimension?.map((item) => item.value) as string[],
          metrics: chart.metrics,
          // get the metric names from eChartData
          //metric_names: eChartData?.series?.map((s) => s.name) || [],
          // metric_names: metrics.map((item) => item.label),
          filters: filterOptions,
          //sende the series without data
          data: eChartData?.series?.map(({ data, ...rest }) => rest) || [],


        };
        chartDataService.create(chartData).then((response) => {
     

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
                    itemStyle: item.itemStyle ,
                    // Copy other properties from prevSeries if needed
                  };
                }else{
                   return {
                    ...prevSeries,
                      name: item.column_name || `Series ${index + 1}`,
                      data: item.values || [],
                      type: prevSeries?.type ??  'bar',
                      itemStyle: prevSeries?.itemStyle ,
                    };
                }

          
              }
            );

          updateChartData(['series'], updatedSeries);
          //  setEChartData((prevData) => {
          //           if (!prevData) return null;
          //           return {
          //               ...prevData,
          //               series: updatedSeries,
          //           };
          //       });
          loadXAxis(response.labels);

            if (response.labels && response.labels.length > 0) {
                // setxData(response.labels[0].values);
                // update only the categories in eChartData and leave the rest unchanged
                // setEChartData((prevData) => {
                //     if (!prevData) return null;
                //     return {
                //         ...prevData,
                //         categories: response.labels[0].values,
                //     };
                //     });
            }
            
        }).catch((error) => {
            console.error('Error fetching chart data:', error);
        });
        }
    }, [ selectedDimension, chartDataService, filterOptions]);



    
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
                        rotate: bottomAxis && bottomAxis.axisLabel && bottomAxis.axisLabel.rotate !== undefined ? bottomAxis.axisLabel.rotate : 45,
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

    // 'import-json' handled by Upload component itself
    default:
      break;
  }
};



  return (
    <div style={{ padding: 0}}>
      {/* <Popover
        content={
          <div style={{ width: 400, height: '80vh' }}></div>
            }
        trigger="click"
        placement="top"
        open ={chartWindowOpen}
        style={{ padding: 5 }}>
    <FloatButton
        shape="circle"
        type="primary"
        onClick={() => {setChartWindowOpen(true);}}
        icon={<FontAwesomeIcon icon={faWandMagicSparkles} />}
      />
        </Popover> */}

      <Row gutter={16}>

        <Col span={chartViewSpan} lg={chartViewSpan} md={chartViewSpan} sm={chartViewSpan} xs={24}>
        <Card 
          title={chart.name}
          styles={{ body: { ...backgroundColor, padding: 0, paddingTop: 15 } }}
          extra={
              <Space>
                  <Button
                    type="default"
                    style={{ ...btnColorLight }}
                    onClick={() => {navigate('/visualize/' + chart?.id + '/edit')}}
                    icon={<FontAwesomeIcon icon={faPen} />}
                  >
                    Edit
                  </Button>
                      <Dropdown
                          menu={{ items: dropdownMenuItems, onClick: handleDropdownMenuClick }}
                          trigger={['click']} >
                          
                          <Button icon={<FontAwesomeIcon icon={faDownload} />} >
                              Export <DownOutlined />
                      </Button>
              </Dropdown>
              <Button
                    type="primary"
                    onClick={() => setFilterColVisible((v) => !v)}
                  >
                    <FontAwesomeIcon icon={faFilter} />
                    {filterColVisible ? "Hide Filters" : "Show Filters"}
                  </Button>
              </Space>
          }>
            
          <div style={{ height: '70vh', padding:5 , minHeight: '400px'}} >
              <ChartRenderer
                  chartRef={chartRef}
                  data={eChartData ?? {
                    categories: [],
                    font: defaultChartFont,
                    series: [],
                  }}
                  style={{ height: '100%' }}
                  />
          </div>
          </Card>
         
           
       
            
        </Col>
            {filterColVisible && (
          <Col span={4} lg={4} md={4} sm={4} xs={24}>
            <div style={{ height: '70vh', overflowY: 'auto' }}>
              <ChartFilter
                chartMetadata={datasetMetadata ?? undefined}
                columns={dimensions}
                filterOptions={filterOptions}
                updateChart={updateChart}
                setServerUpdate={() => {}}
              />
            </div>
          </Col>
        )}
      </Row>
    </div>
  );
};

export default ChartViewer;

