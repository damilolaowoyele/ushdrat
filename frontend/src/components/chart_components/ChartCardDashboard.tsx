import React from 'react';
import { Card, Col, Row, Tooltip } from 'antd';
import { borderStyle } from '../../styles/styles';
import moment from 'moment';
import { Chart } from '../../types/visualize';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCalendar, faDatabase } from '@fortawesome/free-solid-svg-icons';
import { getBaseUrl } from '../../services/url.service';

const { Meta } = Card;

interface ChartCardProps {
  chart: Chart;
    onClick?: () => void;
}

const ChartCardDashboard: React.FC<ChartCardProps> = ({ chart, onClick }) => {


// const menu = <Menu items={menuItems} />;


    return(<Card
    // actions={actions}
        hoverable
        draggable // <-- Enable draggable
        onDragStart={e => {
          e.dataTransfer.setData("chart-id", chart?.id ? chart.id.toString() : "");
          e.dataTransfer.setData("chart-uid", chart?.uid ? chart.uid : "");
          e.dataTransfer.setData("chart-name", chart?.name ? chart.name : "");
        }}
        styles={{ body: { display: 'none', border: 'none' } }}
        onClick={() => {
            onClick && onClick();
        }}
        cover={
        // <img
        //     alt={chart.name}
        //     src={`${getBaseUrl()}/charts/thumbnail/${chart.uid}.png`}
        //     style={{
        //     ...borderStyle,
        //     padding: 5,
        //     height: 150,
        //     objectFit: 'contain',
        //     width: "100%",
        //     }}

        //     onError={e => {
        //     // Show alt text if image fails to load
        //     const img = e.target as HTMLImageElement;
        //     img.onerror = null; // Prevent infinite loop
        //     img.style.objectFit = "contain";
        //     img.src = "/img/svg/logo.svg";
        //   }}
        // />
        <div style={{ position: "relative", width: "100%", border: 'none' }}>
          <img
            alt={chart.name}
            src={`${getBaseUrl()}/charts/thumbnail/${chart.uid}.png`}
            style={{
              padding: 5,
              height: 150,
              objectFit: 'contain',
              width: "100%",
            }}
            onError={e => {
              const img = e.target as HTMLImageElement;
              img.onerror = null;
              img.style.objectFit = "contain";
              img.src = "/img/svg/logo.svg";
            }}
          />
           {/* Database icon at top left with dataset name as tooltip */}
          <Tooltip title={chart?.dataset?.name}>
            <span
              style={{
                position: "absolute",
                top: 8,
                left: 8,
                zIndex: 2,
                padding: 4,
                display: "flex",
                alignItems: "center",
              }}
            >
              <FontAwesomeIcon icon={faDatabase} />
            </span>
          </Tooltip>
          {/* Date at the top */}
          <Tooltip title={moment(chart.created_at).fromNow()}>
            <span
              style={{
                position: "absolute",
                top: 8,
                right: 8,
                zIndex: 2,
                padding: 4,
                display: "flex",
                alignItems: "center",
              }}
            >
              <FontAwesomeIcon icon={faCalendar} />
            </span>
          </Tooltip>
          
          {/* Chart name floating at bottom */}
          <div
            style={{
              position: "absolute",
              bottom: 8,
              left: 8,
              right: 8,
              padding: "4px 8px",
              fontWeight: 500,
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
              pointerEvents: "none",
            }}
            title={chart.name}
          >
            {chart.name}
          </div>
        </div>
        }
    >
        <Meta style={{display: 'none'}}
  //       title={
  //     chart.name
  // }
        description={
            
                <Row style={{ marginBottom: '8px', marginTop: 0  }}>
                    <Col span={24}>
        <span
          style={{
            display: 'inline-block',
            maxWidth: '100%',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            verticalAlign: 'middle',
             fontSize: '12px'
          }}
          title={chart?.dataset?.name}
        >
          <FontAwesomeIcon icon={faDatabase} />{' '}
          {chart?.dataset?.name}
        </span>
            <br />
                        <span style={{
                            fontSize: '12px'
                        }}>
                <FontAwesomeIcon icon={faCalendar}  />{' '}
                {moment(chart.created_at).fromNow()}
            </span>
            </Col>
 
            
            </Row>

        }
        />
    </Card>
)};

export default ChartCardDashboard;