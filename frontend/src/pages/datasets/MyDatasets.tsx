import { lazy, useEffect, useState } from "react";
import {Dataset} from "../../types/dataset";
import mockDatasets from "../../mock/datasets";
import { getUserDatasets } from "../../api/dataset.api";
import AppSubMenu from "../../components/AppSubMenu";

const Container = lazy(() => import("../../common/Container"));
const ScrollToTop = lazy(() => import("../../common/ScrollToTop"));
const PageTitle = lazy(() => import("../../components/PageTitle"));
const Datasets = lazy(() => import("../../components/Datasets"));

const MyDatasets = () => {
  
  const [datasets, setDatasets] = useState<Dataset[]>(mockDatasets);
  const [query, setQuery] = useState<string>("");
  const [total, setTotal] = useState<number>(0);
  const [page, setPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(20);

  const [selectedCategories, setSelectedCategories] = useState<number[]>([]);
  const breadcrumbs = [
    { key: "/", title: <a href="/">Home</a> },
    { key: '/datasets', title: <a href="/datasets">Datasets</a> },
    { key: `/my-datasets`, title: 'My Datasets' },
  ];

  const onCategoryChange = (categories: number[]) => {
    setSelectedCategories(categories);
  };

  const onSearch = (value: string) => {
    setQuery(value);
  };

  useEffect(() => {
    getUserDatasets(query, selectedCategories)
      .then((data) => {
        setDatasets(data.items || []);
        setTotal(data.total || 0);
        setPage(data.page || 1);
        setPageSize(data.page_size || 20);
      })
      .catch((error) => {
        console.error("Error fetching datasets:", error);
      });
  }, [query, selectedCategories]);

  return (
    <>
      <AppSubMenu customBreadcrumb={breadcrumbs} />
    
    <Container>
      <ScrollToTop />
     <PageTitle title="My Datasets"/>
      <Datasets datasets={datasets} onSearch={onSearch} page={page} pageSize={pageSize} total={total} categories={selectedCategories} onCategoryChange={onCategoryChange} />

    
    </Container>
    </>
  );
};

export default MyDatasets;
