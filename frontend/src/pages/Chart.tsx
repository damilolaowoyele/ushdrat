import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Chart } from "../types/visualize";
import crudService from "../api/crud";
import ChartViewer from "../components/chart_components/ChartViewer";
import Container from "../common/Container";
import AppSubMenu from "../components/AppSubMenu";

const ChartPage: React.FC = () =>  {
    const [chart, setChart] = useState<Chart>();
    const { id } = useParams<{ id: string }>();

    const chartService = React.useMemo(() => crudService<Chart>('/api/v1/charts'), []);

      const breadcrumbs = [
            { key: "/", title: <a href="/">Home</a> },
            { key: '/my-charts', title: <a href="/my-charts">Charts</a> },
            { key: `/chart/${id}`, title: chart?.name || 'Chart Details' },
            ]

    useEffect(() => {
        if (id) {
            chartService.getById(id)
                .then((response) => {
                    setChart(response);
                })
                .catch((error) => {
                    console.error("Error fetching chart:", error);
                });
        }
    }, [chartService, id]);
  
  return (
    <>
      <AppSubMenu customBreadcrumb={breadcrumbs} />
      <Container>
             {chart ? <ChartViewer base_chart={chart} /> : null}
      </Container>
     
    </>
  );
}

export default ChartPage;