import React, { useEffect, useRef } from "react";
import { backgroundColor, borderStyle } from "../styles/styles";
import { Alert, Button, Card, Col, Modal, Row, Space } from "antd";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft, faArrowRight } from "@fortawesome/free-solid-svg-icons";
import Loading from "../common/Loading";


interface CardGalleryProps {
    style?: React.CSSProperties;
    children?: React.ReactNode;
    title?: React.ReactNode;
}
const CardGallery: React.FC<CardGalleryProps> = ({ style, children, title }) => {
    const scrollRef = useRef<HTMLDivElement>(null);
    const [loading, setLoading] = React.useState(false);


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

    // const handleChartClick = (idx: number) => {
    //     setSelectedIdx(idx);
    // };

     return (
         <Card 
                  title={title || ''}
                  style={{ marginTop: 16 }}
                  extra={
                    <Space>  
                        {/* <Alert message="Please note that these visuals use a subset of the dataset." type="warning" showIcon /> */}
                    <Space>
                        <Button shape="circle"  onClick={scrollLeft} ><FontAwesomeIcon icon={faArrowLeft} /></Button>

            <Button shape="circle"  onClick={scrollRight}><FontAwesomeIcon icon={faArrowRight}/></Button>
                    </Space>
                    </Space>
                  }>
        <div style={{ position: "relative", width: "100%", height: "100%" }}>
          
       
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
                    {children}
                    
                </div>
            </div>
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

export default CardGallery;