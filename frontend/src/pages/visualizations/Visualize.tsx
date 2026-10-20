import React, { useEffect, useMemo, useState } from "react";
import ChartEditor from "../../components/chart_components/ChartEditor";
import { useLocation, useParams } from "react-router-dom";
import { getDatasetDetails } from "../../api/dataset.api";
import { Chart } from "../../types/visualize";
import crudService from "../../api/crud";
import AppSubMenu from "../../components/AppSubMenu";

const Visualize: React.FC = () =>  {
    // const [dataset, setDataset] = useState<DatasetDetails | null>(null);
    const [chart, setChart] = useState<Chart | null>(null);
    const { id } = useParams<{ id: string }>();
    const [breadcrumbs, setBreadcrumbs] = useState<{ key: string; title: React.ReactNode }[]>([]);

    const location = useLocation();

  // Check if the route is for editing
    const isEdit = location.pathname.endsWith("/edit");
    const chartService = crudService<Chart>('/api/v1/charts');

    useEffect(() => {
        if (id && isEdit) 
        {
            chartService.getById(id)
                .then((response) => {
                    setChart(response);
                    setBreadcrumbs([
                        { key: "/", title: <a href="/">Home</a> },
                        { key: '/my-charts', title: <a href="/my-charts">Charts</a> },
                        { key: `/chart/${id}`, title: response?.name || 'Chart' },
                        { key: `/chart/${id}/edit`, title: 'Edit' },
                    ]);
                })
                .catch((error) => {
                    console.error("Error fetching chart:", error);
                });
        
        }
         else{
            if (id){
                  getDatasetDetails(id)
                .then((data) => {
                    // setDataset(data);
                    // create a new chart based on the dataset
                    const newChart: Chart = {
                        name: `Chart for ${data.name}`,
                        dataset: data,
                        data: {
                            categories: [], // or set to initial categories if available
                            series: [], // or set to initial series if available
                        }, // or set to initial data if available
                        dataset_id: data.id,
                        dimensions: [],
                        metrics: [],
                        filters: [],
                        options: {},
                        uid: '',
                        created_at: new Date().toISOString(),
                        updated_at: new Date().toISOString(),
                        chart_type: ['line'], // default chart type
                        is_public: false,
                        created_by: '', // set this based on your auth context
                    };
                    setChart(newChart);
                    setBreadcrumbs([
                        { key: "/", title: <a href="/">Home</a> },
                        { key: '/my-charts', title: <a href="/my-charts">Charts</a> },
                        { key: `/chart/${id}`, title: chart?.name || 'Chart Details' },
                    ]);
                })
                .catch((error) => {
                    console.error('Error fetching dataset:', error);
                });
            }
          
        }
    }, [id, isEdit]);

    const memoizedBaseChart = useMemo(() => chart, [chart]);

  return (
    <>
      <AppSubMenu customBreadcrumb={breadcrumbs} />
      <ChartEditor base_chart={memoizedBaseChart} />
    </>
  );
}

export default Visualize;