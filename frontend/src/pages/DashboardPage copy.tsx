import React, { useEffect, useState } from "react";
import { Button, Col, Row, Card, Space, theme, Input, notification, Dropdown, MenuProps } from "antd";
import { EditOutlined, SettingOutlined } from "@ant-design/icons";
import { Rnd } from "react-rnd";
import crudService from "../api/crud";
import { Chart, DashboardChart, Dashboard } from "../types/visualize";
import ChartCardDashboard from "../components/chart_components/ChartCardDashboard";
import DashboardChartRenderer from "../components/chart_components/DashboardChartRenderer";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faAngleDown, faArrowTurnDown, faChevronDown, faD, faDownload, faEllipsis, faEllipsisVertical, faImage, faSave, faSearch, faTrash } from "@fortawesome/free-solid-svg-icons";
import { borderStyle, borderStyleDashed } from '../styles/styles';
import { v4 as uuidv4 } from "uuid";
import AppSubMenu from "../components/AppSubMenu";
import Container from "../common/Container";
import html2canvas from "html2canvas";
import { useParams } from "react-router-dom";


const GRID_SIZE = 20; // snap to grid

const DashboardEdit: React.FC = () => {
  const {
    token: { colorBgContainer, borderRadiusLG },
  } = theme.useToken();

  const { id } = useParams<{ id: string }>();
  const [myCharts, setMyCharts] = useState<Chart[]>([]);
  const [editMode, setEditMode] = useState<boolean>(false);
  const [dashboard, setDashboard] = useState<Dashboard>({
    title: "Dashboard 1",
    charts: [],
  });
  const [searchTerm, setSearchTerm] = useState<string>("");
  const containerRef = React.useRef<HTMLDivElement>(null) as React.RefObject<HTMLDivElement>;
  const [containerSize, setContainerSize] = useState({ width: 1200, height: 800 });
  const [api, contextHolder] = notification.useNotification();
  const DASHBOARD_KEY = "my-dashboard-layout";
  const [prevContainerSize, setPrevContainerSize] = useState<{ width: number; height: number }>(containerSize);

  
  const resizeCharts = (response: any) => {
    const relativeCharts: DashboardChart[] = response.charts || [];
      const rearranged = relativeCharts.map((c) => ({
        ...c,
        x: (c.x / 100) * containerSize.width,      // convert percentage back to px
        y: (c.y / 100) * containerSize.height,     // convert percentage back to px
        width: (c.width / 100) * containerSize.width,  // convert percentage back to px
        height: (c.height / 100) * containerSize.height, // convert percentage back to px
      }));

      response.charts = rearranged;
      return response;
  };



  const chartService = React.useMemo(
    () => crudService<Chart>("/api/v1/charts"),
    []
  );

  const dashboardService = React.useMemo(
    () => crudService<Dashboard>("/api/v1/dashboards"),
    []
  );

  useEffect(() => {
    if (!dashboard || !dashboard.charts || dashboard.charts.length === 0) return;
    if (containerSize.width === prevContainerSize.width && containerSize.height === prevContainerSize.height) return;
    // convert chart size
    const prevCharts = dashboard.charts.map((c) => ({
      ...c,
      x: (c.x / prevContainerSize.width) * 100,      // convert to percentage
      y: (c.y / prevContainerSize.height) * 100,     // convert to percentage
      width: (c.width / prevContainerSize.width) * 100,  // convert to percentage
      height: (c.height / prevContainerSize.height) * 100, // convert to percentage
    }));

    // Only run if charts are stored as percentages
    const resizedCharts = prevCharts.map((c) => ({
      ...c,
      x: (c.x / 100) * containerSize.width,
      y: (c.y / 100) * containerSize.height,
      width: (c.width / 100) * containerSize.width,
      height: (c.height / 100) * containerSize.height,
    }));

    setDashboard((prev) => ({
      ...prev,
      charts: resizedCharts,
    }));

    setPrevContainerSize(containerSize);

  }, [containerSize]);

  useEffect(() => {
    if (!id){
      return;
    }
    dashboardService.getById(id)
      .then((response) => {

        response = resizeCharts(response);

      // const relativeCharts: DashboardChart[] = response.charts || [];
      // const rearranged = relativeCharts.map((c) => ({
      //   ...c,
      //   x: (c.x / 100) * containerSize.width,      // convert percentage back to px
      //   y: (c.y / 100) * containerSize.height,     // convert percentage back to px
      //   width: (c.width / 100) * containerSize.width,  // convert percentage back to px
      //   height: (c.height / 100) * containerSize.height, // convert percentage back to px
      // }));

      // response.charts = rearranged;

        setDashboard(response);
      })
      .catch((error) => {
        console.error("Error fetching dashboard:", error);
      });
  }, [id, dashboardService]);

// const saveToLocalStorage = (charts: DashboardChart[], container: { width: number; height: number }) => {
//   const relativeCharts = charts.map((c) => ({
//     ...c,
//     x: c.x / container.width,
//     y: c.y / container.height,
//     width: c.width / container.width,
//     height: c.height / container.height,
//   }));
//   localStorage.setItem(DASHBOARD_KEY, JSON.stringify(relativeCharts));
// };

// const loadFromLocalStorage = (container: { width: number; height: number }): DashboardChart[] => {
//   const saved = localStorage.getItem(DASHBOARD_KEY);
//   if (!saved) return [];
//   const relativeCharts: DashboardChart[] = JSON.parse(saved);
//   return relativeCharts.map((c) => ({
//     ...c,
//     x: c.x * container.width,
//     y: c.y * container.height,
//     width: c.width * container.width,
//     height: c.height * container.height,
//   }));
// };

const saveToLocalStorage = async (charts: DashboardChart[], container: { width: number; height: number }) => {
  const relativeCharts = charts.map((c) => ({
    ...c,
    x: (c.x / container.width) * 100,      // convert to percentage
    y: (c.y / container.height) * 100,     // convert to percentage
    width: (c.width / container.width) * 100,  // convert to percentage
    height: (c.height / container.height) * 100, // convert to percentage
  }));
  localStorage.setItem(DASHBOARD_KEY, JSON.stringify(relativeCharts));

   const updatedDashboard = {
    ...dashboard,
    charts: relativeCharts,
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

    // Prepare form data
    const formData = new FormData();
    formData.append("file", blob, "dashboard-thumbnail.png");
    formData.append("dashboard", JSON.stringify(updatedDashboard));


  if (dashboard.id !== undefined && dashboard.id > 0) {
    dashboardService.putFile(dashboard.id, formData).then((response) => {
      // check if response.charts is of type string and convert is to json
      response = resizeCharts(response);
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
      response = resizeCharts(response);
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

const exportToImage = async (divRef: React.RefObject<HTMLDivElement>, filename = "image.png") => {
  if (divRef.current) {
    const canvas = await html2canvas(divRef.current, {
      backgroundColor: null, // transparent background
      useCORS: true,
    });
    const dataUrl = canvas.toDataURL("image/png");
    const link = document.createElement("a");
    link.href = dataUrl;
    link.download = filename;
    link.click();
  }
};

const loadFromLocalStorage1 = (container: { width: number; height: number }): DashboardChart[] => {
  const saved = localStorage.getItem(DASHBOARD_KEY);
  if (!saved) return [];
  const relativeCharts: DashboardChart[] = JSON.parse(saved);
  return relativeCharts.map((c) => ({
    ...c,
    x: (c.x / 100) * container.width,      // convert percentage back to px
    y: (c.y / 100) * container.height,     // convert percentage back to px
    width: (c.width / 100) * container.width,  // convert percentage back to px
    height: (c.height / 100) * container.height, // convert percentage back to px
  }));
};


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



// Load from localStorage on mount
// useEffect(() => {

//   if (containerSize.width > 0) {
//     const restored = loadFromLocalStorage(containerSize);
//     if (restored.length > 0) {
//       setDashboard((prev) => ({
//         ...prev,
//         charts: restored,
//       }));
//     }
//   }
// }, [containerSize]);

// Save manually
const handleSave = () => {
  if (containerSize.width > 0) {
    // get the height from containerRef
    const height = containerRef.current?.clientHeight || 0;
    const width = containerRef.current?.clientWidth || 0;
    saveToLocalStorage(dashboard?.charts ?? [], { width, height });
  }
};

  const titleComponent = (
   <Input placeholder="Dashboard Title" size="large" 
   value={dashboard.title} 
   onChange={(e) => {
    if (editMode) {
      setDashboard((prev) => ({ ...prev, title: e.target.value }))
    }
   }} style={{ width: '100%' }} variant="borderless" prefix={editMode && <EditOutlined />} />
  );
 const items: MenuProps['items'] = [
  {
    key: 'png',
    label: 'PNG',
    icon: <FontAwesomeIcon icon={faImage} />,
    onClick: () => exportToImage(containerRef, `${dashboard.title || 'dashboard'}.png`),
  },

];

  const headerControls = (
    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
      {editMode && (
        <Button type="primary" onClick={handleSave}>
         <FontAwesomeIcon icon={faSave} /> Save
      </Button>
      )}
      {!editMode && (
        <Button type="default" onClick={() => setEditMode(true)}>
          Edit
        </Button>
      )}
      {/*Add a dropdown for exporting the dashboard*/}
      <Dropdown menu={{ items }} trigger={['click']}>
        <Button type="default">
          Export <FontAwesomeIcon icon={faAngleDown} />
        </Button>
      </Dropdown>
    </div>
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


  const removeChart = (id: string) => {
    if (!dashboard) return;
    setDashboard((prev) => {
      return {
        ...prev,
        charts: prev.charts.filter((c) => c.id !== id),
      };
    });
  };

  const snapToGrid = (val: number) => Math.round(val / GRID_SIZE) * GRID_SIZE;


  return (
    <>
    {contextHolder}
      <AppSubMenu title={titleComponent} control={headerControls} />
      <Container>
    <Row gutter={16} style={{ minHeight: "100vh" }}>
      {/* Main Dashboard */}
      <Col span={editMode ? 20 : 24}>
        <div
          style={{ ...borderStyle, height: "100vh", display: "flex", flexDirection: "column" }}
          // styles={{ body: { padding: "12px", flex: 1, display: "flex", flexDirection: "column" } }}
        >

          <div
            ref={containerRef}
            style={{
              position: "relative",
              width: "100%",
              height: "100%",
              minHeight: "100%",
              background: colorBgContainer,
                  overflowY: "auto",         // Only vertical scroll
    overflowX: "hidden",       // Prevent horizontal scroll/overflow
              //borderRadius: borderRadiusLG,

            }}

              onDragOver={e => e.preventDefault()}
              onDrop={e => {
                e.preventDefault();
                const chartId = e.dataTransfer.getData("chart-id");
                // const chartType = e.dataTransfer.getData("chart-type") as ChartConfig["type"];
                // Get drop position relative to the canvas
                const rect = e.currentTarget.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;

                // create a new uuid
                const newId = uuidv4();

                console.log("Dropped chart:", { chartId, x, y });
                if (!chartId) return;
                setDashboard((prev) => {
  
                  return {
                    ...prev,
                    charts: [
                      ...prev.charts,
                      {
                        id: newId,
                        chart_id: Number(chartId),
                        x,
                        y,
                        width: 400,
                        height: 300,
                      },
                    ],
                  };
                });

                console.log("Current dashboard state:", dashboard);

              }}
          >
            {dashboard?.charts.map((chart) => (
              <Rnd
                key={chart.id}
                // default={{
                //   x: chart.x,
                //   y: chart.y,
                //   width: chart.width,
                //   height: chart.height,
                // }}
                 size={{ width: chart.width, height: chart.height }}
  position={{ x: chart.x, y: chart.y }}
                bounds="parent"
                minWidth={250}
                minHeight={200}
                dragGrid={[GRID_SIZE, GRID_SIZE]}
                resizeGrid={[GRID_SIZE, GRID_SIZE]}
                 enableResizing={editMode} // <-- disables resizing if not in editMode
    disableDragging={!editMode} // <-- disables dragging if not in editMode
                onDragStop={(e, d) => {
                  console.log("Drag stop:", d.x, d.y);
                  setDashboard((prev) => {
                    return {
                      ...prev,
                      charts: prev.charts.map((c) =>
                        c.id === chart.id
                          ? { ...c, x: snapToGrid(d.x), y: snapToGrid(d.y) }
                          : c
                      ),
                    };
                  });
                }}
                onResizeStop={(e, dir, ref, delta, pos) => {
                  setDashboard((prev) => {
                    return {
                      ...prev,
                      charts: prev.charts.map((c) =>
                        c.id === chart.id
                          ? {
                              ...c,
                            x: snapToGrid(pos.x),
                            y: snapToGrid(pos.y),
                            width: snapToGrid(ref.offsetWidth),
                            height: snapToGrid(ref.offsetHeight),
                          }
                        : c
                    ),
                };
              });
            }}
          >
            <div

              style={{
                    ...(editMode ? borderStyleDashed : {}),
                    width: "100%",
                    padding: 15,
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    
                  }}
                 
                >
                  {editMode && ( <Button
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
                                  </Button>)}
                  
                  {/* <ReactECharts
                    option={getChartOptions(chart.type)}
                    style={{ height: "100%", width: "100%" }}
                  /> */}
                  <DashboardChartRenderer id={chart.chart_id} />
                </div>
              </Rnd>
            ))}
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
        <Space direction="vertical" style={{ width: "100%",  maxHeight: "80vh", // or any height you prefer
    overflowY: "auto", paddingRight: 4 }}>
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
    </>
  );
};

export default DashboardEdit;