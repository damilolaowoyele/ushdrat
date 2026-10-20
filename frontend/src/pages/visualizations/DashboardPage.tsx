import React, { useEffect, useState, useRef } from "react";
import { Button, Col, Row, Space, theme, Input, notification, Dropdown, Flex } from "antd";
import { EditOutlined } from "@ant-design/icons";
import { Rnd } from "react-rnd";
import crudService from "../../api/crud";
import { Chart, DashboardChart, Dashboard } from "../../types/visualize";
import ChartCardDashboard from "../../components/chart_components/ChartCardDashboard";
import DashboardChartRenderer from "../../components/chart_components/DashboardChartRenderer";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faAngleDown, faImage, faSave, faSearch, faTrash, faPen } from "@fortawesome/free-solid-svg-icons";
import { borderStyle, borderStyleDashed } from '../../styles/styles';
import { v4 as uuidv4 } from "uuid";
import AppSubMenu from "../../components/AppSubMenu";
import Container from "../../common/Container";
import html2canvas from "html2canvas";
import { useParams } from "react-router-dom";
import DashboardTitleModal from "../../components/chart_components/DashboardTitleModal";
import { defaultChartFont } from "../../chart/chartConfig";

const GRID_SIZE = 20;

const DashboardEdit: React.FC = () => {
  const {
    token: { colorBgContainer },
  } = theme.useToken();

  const { id } = useParams<{ id: string }>();
  const [myCharts, setMyCharts] = useState<Chart[]>([]);
  const [editMode, setEditMode] = useState<boolean>(false);
  const [dashboard, setDashboard] = useState<Dashboard>({
    title: "Dashboard 1",
    charts: [],
  });
  const [searchTerm, setSearchTerm] = useState<string>("");
  const containerRef = useRef<HTMLDivElement>(null) as React.RefObject<HTMLDivElement>;
  const [containerSize, setContainerSize] = useState({ width: 1200, height: 800 });
  const [api, contextHolder] = notification.useNotification();
  const [showBorder, setShowBorder] = useState<boolean>(false);
  const DASHBOARD_KEY = "my-dashboard-layout";
  const [title, setTitle] = useState<string>("New Dashboard");
  const [isEditingTitle, setIsEditingTitle] = useState<boolean>(false);
  const [titleSettings, setTitleSettings] = useState<React.CSSProperties>({
         fontFamily: defaultChartFont,
        fontSize: '16px',
        textAlign: 'left',
        fontWeight: 'normal',
        fontStyle: 'bold',
        textDecoration: 'none',
  });


  //check if the url has new at the end
  const isNewDashboard = window.location.pathname.endsWith("/new");
  useEffect(() => {
    if (isNewDashboard) {
      setEditMode(true);
      setShowBorder(true);
    }
  }, [isNewDashboard]);

  // Track container size
  useEffect(() => {
    if (!containerRef.current) return;
    const resizeObserver = new ResizeObserver((entries) => {
      for (let entry of entries) {
        if (entry.contentRect) {
          setContainerSize({
            width: entry.contentRect.width,
            height: entry.contentRect.height,
          });
        }
      }
    });
    resizeObserver.observe(containerRef.current);
    return () => resizeObserver.disconnect();
  }, []);

  // Load dashboard from server and convert charts to percentages
  const dashboardService = React.useMemo(
    () => crudService<Dashboard>("/api/v1/dashboards"),
    []
  );

  useEffect(() => {
    if (!id) return;
    dashboardService.getById(id)
      .then((response) => {
        setDashboard(response);

        if (response.extra && response.extra.title) {
          setTitle(response.extra.title);
        }
        if (response.extra && response.extra.title_settings) {
          setTitleSettings(response.extra.title_settings);
        }
      })
      .catch((error) => {
        console.error("Error fetching dashboard:", error);
      });
  }, [id, dashboardService, containerSize.width, containerSize.height]);

  // When container size changes, convert percentages to pixels for rendering
  const chartsInPixels = dashboard.charts.map((c) => ({
    ...c,
    x: (c.x / 100) * containerSize.width,
    y: (c.y / 100) * containerSize.height,
    width: (c.width / 100) * containerSize.width,
    height: (c.height / 100) * containerSize.height,
  }));

  // Save charts as percentages
  const saveToLocalStorage = async (charts: DashboardChart[], container: { width: number; height: number }) => {
    const relativeCharts = charts.map((c) => ({
      ...c,
      x: (c.x / container.width) * 100,
      y: (c.y / container.height) * 100,
      width: (c.width / container.width) * 100,
      height: (c.height / container.height) * 100,
    }));
    localStorage.setItem(DASHBOARD_KEY, JSON.stringify(relativeCharts));
    // ...rest of save logic...
    const updatedDashboard = {
    ...dashboard,
    charts: relativeCharts,
    extra: { title: title, title_settings: titleSettings }
  };

  //setDashboard(updatedDashboard);

  if (containerRef.current) {
    const canvas = await html2canvas(containerRef.current, {
      backgroundColor: null, // transparent background
      useCORS: true,
    });
    const dataUrl = canvas.toDataURL("image/png");

    // Convert base64 to Blob
    const byteString = atob(dataUrl.split(',')[1]);
    const mimeString = dataUrl.split(',')[0].split(':')[1].split(';')[0];
    const ab = new ArrayBuffer(byteString.length);
    const ia = new Uint8Array(ab);
    for (let i = 0; i < byteString.length; i++) {
      ia[i] = byteString.charCodeAt(i);
    }
    const blob = new Blob([ab], { type: mimeString });

    console.log("Blob created:", updatedDashboard);
    // Prepare form data
    const formData = new FormData();
    formData.append("file", blob, "dashboard-thumbnail.png");
    formData.append("dashboard", JSON.stringify(updatedDashboard));


  if (dashboard.id !== undefined && dashboard.id > 0) {
    dashboardService.putFile(dashboard.id, formData).then((response) => {

      setDashboard(response);
      api.success({
        message: 'Dashboard updated',
        description: `Successfully updated dashboard [${response.title}]`,
        duration: 5,
      });

    }).catch((error) => {
      api.error({
        message: 'Error updating dashboard',
        description: `Failed to update dashboard [${dashboard.title}]: ${error.message}`,
        duration: 5,
      });
    });
  } else {
    dashboardService.postFile(formData).then((response) => {
      setDashboard(response);
      api.success({
        message: 'Dashboard created',
        description: `Successfully created dashboard [${response.title}]`,
        duration: 5,
      });
    }).catch((error) => {
      api.error({
        message: 'Error creating dashboard',
        description: `Failed to create dashboard [${dashboard.title}]: ${error.message}`,
        duration: 5,
      });
    });
  }

}
  };

  // Add chart on drop (store as percentages)
  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const chartId = e.dataTransfer.getData("chart-id");
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const newId = uuidv4();
    if (!chartId) return;
    setDashboard((prev) => ({
      ...prev,
      charts: [
        ...prev.charts,
        {
          id: newId,
          chart_id: Number(chartId),
          x: (x / containerSize.width) * 100,
          y: (y / containerSize.height) * 100,
          width: (400 / containerSize.width) * 100,
          height: (300 / containerSize.height) * 100,
        },
      ],
    }));
  };

  // Update chart position/size (store as percentages)
  const handleDragStop = (id: string, d: { x: number; y: number }) => {
    setDashboard((prev) => ({
      ...prev,
      charts: prev.charts.map((c) =>
        c.id === id
          ? {
              ...c,
              x: (snapToGrid(d.x) / containerSize.width) * 100,
              y: (snapToGrid(d.y) / containerSize.height) * 100,
            }
          : c
      ),
    }));
  };

  const handleResizeStop = (id: string, ref: HTMLDivElement, pos: { x: number; y: number }) => {
    setDashboard((prev) => ({
      ...prev,
      charts: prev.charts.map((c) =>
        c.id === id
          ? {
              ...c,
              x: (snapToGrid(pos.x) / containerSize.width) * 100,
              y: (snapToGrid(pos.y) / containerSize.height) * 100,
              width: (snapToGrid(ref.offsetWidth) / containerSize.width) * 100,
              height: (snapToGrid(ref.offsetHeight) / containerSize.height) * 100,
            }
          : c
      ),
    }));
  };

  const snapToGrid = (val: number) => Math.round(val / GRID_SIZE) * GRID_SIZE;

  const removeChart = (id: string) => {
    setDashboard((prev) => ({
      ...prev,
      charts: prev.charts.filter((c) => c.id !== id),
    }));
  };

  const titleComponent = (
    <Input
      placeholder="Dashboard Title"
      size="large"
      value={dashboard.title}
      onChange={(e) => {
        if (editMode) {
          setDashboard((prev) => ({ ...prev, title: e.target.value }));
        }
      }}
      style={{ width: '100%' }}
      variant="borderless"
      prefix={editMode && <EditOutlined />}
    />
  );

  const headerControls = (
    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
      {editMode && (
        <Button type="primary" onClick={() => saveToLocalStorage(chartsInPixels, containerSize)}>
          <FontAwesomeIcon icon={faSave} /> Save
        </Button>
      )}
      {!editMode && (
        <Button type="default" onClick={() => {
          setEditMode(true);
          setShowBorder(true);
        }}>
          Edit
        </Button>
      )}
      <Dropdown
        menu={{
          items: [
            {
              key: 'png',
              label: 'PNG',
              icon: <FontAwesomeIcon icon={faImage} />,
              onClick: () => exportToImage(containerRef, `${dashboard.title || 'dashboard'}.png`),
            },
          ],
        }}
        trigger={['click']}
      >
        <Button type="default">
          Export <FontAwesomeIcon icon={faAngleDown} />
        </Button>
      </Dropdown>
    </div>
  );

  const exportToImage = async (divRef: React.RefObject<HTMLDivElement>, filename = "image.png") => {
    if (divRef.current) {
      const canvas = await html2canvas(divRef.current, {
        backgroundColor: null,
        useCORS: true,
      });
      const dataUrl = canvas.toDataURL("image/png");
      const link = document.createElement("a");
      link.href = dataUrl;
      link.download = filename;
      link.click();
    }
  };

  const chartService = React.useMemo(
    () => crudService<Chart>("/api/v1/charts"),
    []
  );

  useEffect(() => {
    const filter = `search=${searchTerm}`;
    chartService
      .getAll(filter)
      .then((response) => {
        setMyCharts(response.items);
      })
      .catch((error) => {
        console.error("Error fetching charts:", error);
      });
  }, [chartService, searchTerm]);

  return (
    <>
      {contextHolder}
      <AppSubMenu title={titleComponent} control={headerControls} />
      <Container>
        <Row gutter={16} style={{ minHeight: "100vh" }}>
          {/* Main Dashboard */}
          <Col span={editMode ? 20 : 24}>
        <div ref={containerRef}>
        <Flex
            style={{
              ...(showBorder ? borderStyle : {}),
              marginBottom: 10,
              padding: 5,
              width: '100%',
            }}
            justify="space-between"
            align="center"
          >
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ ...titleSettings, width: '100%' }}>
                {title}
              </div>
            </div>
            {editMode && (
              <Button shape="circle" onClick={() => setIsEditingTitle(true)}>
                <FontAwesomeIcon icon={faPen} />
              </Button>
            )}
          </Flex>

     
            <div style={{ ...(showBorder ? borderStyle : {}), height: "100vh", display: "flex", flexDirection: "column" }}>
              
              <div
                // ref={containerRef}
                style={{
                  position: "relative",
                  width: "100%",
                  height: "100%",
                  minHeight: "100%",
                  // background: colorBgContainer,
                  overflowY: "auto",
                  overflowX: "hidden",
                }}
                onDragOver={e => e.preventDefault()}
                onDrop={handleDrop}
              >
                {chartsInPixels.map((chart) => (
                  <Rnd
                    key={chart.id}
                    size={{ width: chart.width, height: chart.height }}
                    position={{ x: chart.x, y: chart.y }}
                    bounds="parent"
                    minWidth={250}
                    minHeight={200}
                    dragGrid={[GRID_SIZE, GRID_SIZE]}
                    resizeGrid={[GRID_SIZE, GRID_SIZE]}
                    enableResizing={editMode}
                    disableDragging={!editMode}
                    onDragStop={(e, d) => handleDragStop(chart.id, d)}
                    onResizeStop={(e, dir, ref, delta, pos) => handleResizeStop(chart.id, ref as HTMLDivElement, pos)}
                  >
                    <div
                      style={{
                        ...(editMode ? borderStyleDashed : {}),
                        width: "100%",
                        padding: 15,
                        height: "100%",
                        display: "flex",
                        flexDirection: "column",
                        position: "relative",
                      }}
                    >
                      {editMode && (
                        <Button
                          onClick={() => removeChart(chart.id)}
                          size="small"
                          shape="circle"
                          type="text"
                          danger
                          style={{
                            position: "absolute",
                            top: 10,
                            left: 10,
                            background: "none",
                            cursor: "pointer",
                            zIndex: 2,
                          }}
                          title="Delete chart"
                        >
                          <FontAwesomeIcon icon={faTrash} />
                        </Button>
                      )}
                      <DashboardChartRenderer id={chart.chart_id} />
                    </div>
                  </Rnd>
                ))}
              </div>
            </div>

            </div>
          </Col>
          {/* Sidebar with saved charts */}
          <Col span={editMode ? 4 : 0}>
            <Input
              style={{ marginBottom: 10 }}
              placeholder="Search charts..."
              suffix={<FontAwesomeIcon icon={faSearch} />}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <Space direction="vertical" style={{ width: "100%", maxHeight: "80vh", overflowY: "auto", paddingRight: 4 }}>
              {myCharts.map((chart) => (
                <ChartCardDashboard
                  key={chart.id}
                  chart={chart}
                  onClick={() => {
                    // Could load chart into dashboard here
                  }}
                />
              ))}
            </Space>
          </Col>
        </Row>
      </Container>

    <DashboardTitleModal 
        visible={isEditingTitle} 
        initialTitle={title} 
        initialStyle={titleSettings}
        onCancel={() => {
          setIsEditingTitle(false);
        }} 
        onSave={(newTitle, newStyle) => 
          {
            setTitle(newTitle);
            setTitleSettings(newStyle);
            setIsEditingTitle(false);
            // setDashboard((prev) => ({ ...prev, title: newTitle }));
          }} />
    </>
  );
};

export default DashboardEdit;