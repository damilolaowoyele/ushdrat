import React, { useEffect, useRef } from "react";
import crudService from "../../api/crud";

import { EChartData } from "../../chart/chartOptionsFactory";
import { defaultChartFont } from "../../chart/chartConfig";
import ChartRenderer from "./ChartRenderer";
import { backgroundColor, borderStyle } from "../../styles/styles";
import { Alert, Button, Card, Col, Modal, Row, Space } from "antd";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft, faArrowRight } from "@fortawesome/free-solid-svg-icons";
import { ChartMetric, ChartQueryData } from "../../types/visualize";
import Loading from "../../common/Loading";


interface PredictionGalleryProps {
    dataset_id: number;
    style?: React.CSSProperties;
    loadPrediction: (columns: string[], metrics: ChartMetric[], eData: EChartData) => void;
}
const PredictionGallery: React.FC<PredictionGalleryProps> = ({ dataset_id, style, loadPrediction }) => {
    const chartPredictionService = React.useMemo(() => crudService<any>("/api/v1/chart-predictions"), []);
    const [chartData, setChartData] = React.useState<ChartQueryData[]>([]);
    const [charts, setCharts] = React.useState<EChartData[]>([]);
    const scrollRef = useRef<HTMLDivElement>(null);
    const [selectedIdx, setSelectedIdx] = React.useState<number | null>(null);
    const [modalOpen, setModalOpen] = React.useState(false);
    const [loading, setLoading] = React.useState(false);

    useEffect(() => {
        setLoading(true);
        chartPredictionService.getAllUnpaginated(`dataset_id=${dataset_id}`).then((data) => {
            let chart_data: EChartData[] = [];
           
            chart_data = data.map((prediction) => ({
                ...prediction.chart_output,
                toolboxEnabled: false,
                formatYAxis: true,
                font: defaultChartFont,
            }));
            setCharts(chart_data);

            let chartQueryData: ChartQueryData[] = [];
            chartQueryData = data.map((prediction) => ({
                ...prediction.chart_data
            }));
            setChartData(chartQueryData);
            setLoading(false);
        });
    }, [dataset_id, chartPredictionService]);

       const scrollLeft = () => {
        if (scrollRef.current) {
            scrollRef.current.scrollBy({ left: -340, behavior: "smooth" });
        }
    };

    const scrollRight = () => {
        if (scrollRef.current) {
            scrollRef.current.scrollBy({ left: 340, behavior: "smooth" });
        }
    };

    const handleChartClick = (idx: number) => {
        setSelectedIdx(idx);
        setModalOpen(true);
    };

     return (
         <Card 
                  title={'Visual Ideas'}
                  style={{ marginTop: 16 }}
                  extra={
                    <Space>  <Alert message="Please note that these visuals use a subset of the dataset." type="warning" showIcon />
                    <Space>
                        <Button shape="circle"  onClick={scrollLeft} ><FontAwesomeIcon icon={faArrowLeft} /></Button>

            <Button shape="circle"  onClick={scrollRight}><FontAwesomeIcon icon={faArrowRight}/></Button>
                    </Space>
                    </Space>
                  }>
        <div style={{ position: "relative", width: "100%", height: "100%" }}>
          
            {/* <Button shape="circle" type="primary" onClick={scrollLeft} style={{
                    position: "absolute",
                    left: 0,
                    top: "50%",
                    transform: "translateY(-50%)",
                    zIndex: 2,
                    cursor: "pointer",
                    boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                }}>
                    <FontAwesomeIcon icon={faArrowLeft} />
            </Button>

            <Button shape="circle" type="primary" onClick={scrollRight} style={{
                    position: "absolute",
                    right: 0,
                    top: "50%",
                    transform: "translateY(-50%)",
                    zIndex: 2,
                    cursor: "pointer",
                    boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                }}>
                    <FontAwesomeIcon icon={faArrowRight}/>
                    </Button> */}
            <div
                ref={scrollRef}
                style={{
                    ...style,
                    overflowX: "auto",
                    overflowY: "hidden",
                    paddingBottom: "10px",
                    height: "100%",
                    width: "100%",
                    scrollbarWidth: "none", // Firefox
                    msOverflowStyle: "none", // IE 10+
                }}
                // Hide scrollbar for Chrome, Safari, Opera
                className="hide-scrollbar"
            >
                <div style={{ minWidth: 1280, width: "fit-content" }}>
                    {loading && (
                        <div style={{ textAlign: "center" }}>
                            <Loading />
                        </div>
                    )}
                    <Row gutter={[24, 24]} wrap={false}>
                        {charts.map((item, idx) => (
                            <Col key={idx} 
                            style={{ 
                                minWidth: 320, 
                                maxWidth: 320,
                                cursor: "pointer",
                                 }} 
                                span={6} xs={24} sm={12} md={8} lg={6}   onClick={() => handleChartClick(idx)}>
                                <div
                                    style={{
                                        ...borderStyle,
                                        ...backgroundColor,
                                        borderRadius: 5,
                                        display: "flex",
                                        flexDirection: "column",
                                        alignItems: "center",
                                        height: "100%",
                                        border: selectedIdx === idx ? "2px solid #096B68" : borderStyle.border,
                                        transition: "border 0.2s, box-shadow 0.2s",
                                        
                                    }}
                                >
                                    <div style={{ width: "100%", height: "100%", padding: "10px", marginLeft: 20, minHeight: 220, }}>
                                        <ChartRenderer
                                            data={
                                                item ?? {
                                                    categories: [],
                                                    title: "",
                                                    font: defaultChartFont,
                                                    legendEnabled: false,
                                                    series: [],
                                                }
                                            }
                                            style={{ height: "100%" }}
                                        />
                                    </div>
                                </div>
                            </Col>
                        ))}
                    </Row>
                </div>
            </div>
            <Modal
                open={modalOpen}
                onCancel={() => setModalOpen(false)}
                width={800}
                centered
                okText="Add to Designer"
                onOk={()=>{
                        const metrics = chartData[selectedIdx!].metrics;
                        const columns = chartData[selectedIdx!].columns;

                        loadPrediction(columns, metrics, charts[selectedIdx!]);
                        setModalOpen(false);
                }}
                title={selectedIdx !== null && charts[selectedIdx]?.chartObject?.title ? charts[selectedIdx].chartObject?.title.text : "Chart"}
            >
                {selectedIdx !== null && charts[selectedIdx] && (
                    <ChartRenderer
                        data={charts[selectedIdx]}
                        style={{ height: 400, minWidth: '100%', width: "100%" }}
                    />
                )}
            <Alert style={{ marginTop: 16 }} message="Please note that this chart is showing a preview based on a portion of the dataset. The full dataset will be loaded on the designer." type="info" />
            </Modal>
            <style>
                {`
                .hide-scrollbar::-webkit-scrollbar {
                    display: none;
                }
                `}
            </style>
        </div>
        </Card>
    );

   
};

export default PredictionGallery;