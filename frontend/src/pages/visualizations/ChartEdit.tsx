import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Chart } from "../../types/visualize";
import crudService from "../../api/crud";
import ChartEditor from "../../components/chart_components/ChartEditor";
import AppSubMenu from "../../components/AppSubMenu";

const ChartEdit: React.FC = () =>  {
    const [chart, setChart] = useState<Chart>();
    const { id } = useParams<{ id: string }>();

    const chartService = React.useMemo(() => crudService<Chart>('/api/v1/charts'), []);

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

       const breadcrumbs = [
            { key: "/", title: <a href="/">Home</a> },
            { key: '/my-charts', title: <a href="/my-charts">Charts</a> },
            { key: `/chart/${id}`, title: chart?.name || 'Chart Details' },
            { key: `/chart/${id}/edit`, title: 'Edit' },
            ]
  
  return (
    <>
      <AppSubMenu customBreadcrumb={breadcrumbs} />
      {chart ? <ChartEditor base_chart={chart} /> : null}
    </>
  );
}

export default ChartEdit;