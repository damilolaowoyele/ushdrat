import { lazy, useEffect, useState } from "react";
import {Dataset} from "../../types/dataset";
import mockDatasets from "../../mock/datasets";
import { getDatasets, getUserDatasets } from "../../api/dataset.api";
import { useTranslation } from "react-i18next";
import AppSubMenu from "../../components/AppSubMenu";
import { Button, Dropdown, MenuProps, Space, Tabs, TabsProps } from "antd";
import { useNavigate } from "react-router-dom";
import { DownOutlined } from "@ant-design/icons";

const Container = lazy(() => import("../../common/Container"));
const ScrollToTop = lazy(() => import("../../common/ScrollToTop"));
const PageTitle = lazy(() => import("../../components/PageTitle"));
const Datasets = lazy(() => import("../../components/Datasets"));
const ConnectionsModal = lazy(() => import("../../components/ConnectionsModal"));

const DatasetsPage = () => {
  
  const [datasets, setDatasets] = useState<Dataset[]>(mockDatasets);
  const [query, setQuery] = useState<string>("");
  const [total, setTotal] = useState<number>(0);
  const [page, setPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(24);
  const [selectedCategories, setSelectedCategories] = useState<number[]>([]);
  const { t } = useTranslation();

  const [userQuery, setUserQuery] = useState<string>("");
  const [userDatasets, setUserDatasets] = useState<Dataset[]>([]);
  const [userTotal, setUserTotal] = useState<number>(0);
  const [userPage, setUserPage] = useState<number>(1);
  const [userPageSize, setUserPageSize] = useState<number>(24);
  const [isConnectionsModalVisible, setIsConnectionsModalVisible] = useState<boolean>(false);
  const navigate = useNavigate();


  const breadcrumbs = [
    { key: "/", title: <a href="/">Home</a> },
    { key: "/datasets", title: "Datasets" },
  ];

    const onSearchUser = (value: string) => {
      setUserQuery(value);

        getUserDatasets(value)
        .then((data) => {
          setUserDatasets(data.items || []);
          setUserTotal(data.total || 0);
          setUserPage(data.page || 1);
          setUserPageSize(data.page_size || 24);
        })
        .catch((error) => {
          console.error("Error fetching datasets:", error);
        });
    };


    useEffect(() => {
        // Fetch user datasets when userQuery changes
        getUserDatasets(userQuery, selectedCategories, userPage, userPageSize)
        .then((data) => {
          setUserDatasets(data.items || []);
          setUserTotal(data.total || 0);
          setUserPage(data.page || 1);
          setUserPageSize(data.page_size || 24);
        })
        .catch((error) => {
          console.error("Error fetching datasets:", error);
        });
    }, [userQuery, selectedCategories, userPage, userPageSize]);
  
    // useEffect(() => {
    //   getUserDatasets(userQuery)
    //     .then((data) => {
    //       setUserDatasets(data.items || []);
    //       setUserTotal(data.total || 0);
    //       setUserPage(data.page || 1);
    //       setUserPageSize(data.page_size || 20);
    //     })
    //     .catch((error) => {
    //       console.error("Error fetching datasets:", error);
    //     });
    // }, [userQuery]);



  const onSearch = (value: string) => {
    setQuery(value);
  };

  const onCategoryChange = (categories: number[]) => {
    setSelectedCategories(categories);
  };

  useEffect(() => {
    getDatasets(query, selectedCategories, page, pageSize)
      .then((data) => {
        setDatasets(data.items || []);
        setTotal(data.total || 0);
        setPage(data.page || 1);
        setPageSize(data.page_size || 24);
      })
      .catch((error) => {
        console.error("Error fetching datasets:", error);
      });
  }, [query, selectedCategories, page, pageSize]);

  const onChange = (key: string) => {
    if (key === "my-datasets") {
      if (userDatasets.length === 0) { // Fetch only if not already fetched
       getUserDatasets(userQuery, selectedCategories)
        .then((data) => {
          setUserDatasets(data.items || []);
          setUserTotal(data.total || 0);
          setUserPage(data.page || 1);
          setUserPageSize(data.page_size || 24);
        })
        .catch((error) => {
          console.error("Error fetching datasets:", error);
        });
      }
    }
  };

  const allDatasetsComponent = (
    <>
     <PageTitle title={t("Datasets")} subTitle={t("Explore a wide range of datasets available for your projects.")} />
     
      <Datasets datasets={datasets} onSearch={onSearch} page={page} pageSize={pageSize} total={total} categories={selectedCategories} onCategoryChange={onCategoryChange} setPage={setPage} />
      </>
  );

  const userDatasetsComponent = (
    <>
      <PageTitle title={t("My Datasets")} subTitle={t("Manage your personal datasets.")} />
      <Datasets datasets={userDatasets} onSearch={onSearchUser} page={userPage} pageSize={userPageSize} total={userTotal} categories={selectedCategories} onCategoryChange={onCategoryChange} setPage={setUserPage} />
    </>
  );

  const items: TabsProps['items'] = [
    {
      key: 'datasets',
      label: 'All Datasets',
      children: allDatasetsComponent,
    },
    {
      key: 'my-datasets',
      label: 'My Datasets',
      children: userDatasetsComponent,
    },

  ];

  const menuItems: MenuProps['items'] = [
    {
        key: 'from-file',
        label: t('From File'),
        onClick: () => navigate("/new-dataset"),
    },
    {
      key: 'from-connection',
      label: t('From Data Source'),
      onClick: () => {
        setIsConnectionsModalVisible(true);
      },
    },
    {
      key: 'from-dhis2',
      label: t('From DHIS2'),
      onClick: () => navigate("/dataset-from-dhis"),
    },

  ];

  const headerControl = (
    <Space>
      <Button onClick={() => navigate("/connections")}>Data Sources</Button>
      <Dropdown menu={{ items: menuItems }} placement="bottomLeft" arrow>
        <Button type="primary"> 
          <Space>
          New Dataset
          <DownOutlined />
        </Space></Button>
      </Dropdown>

    </Space>
  );

  return (
    <>
      <AppSubMenu customBreadcrumb={breadcrumbs} control={headerControl} />
    <Container>
      <ScrollToTop />

     <Tabs defaultActiveKey="datasets" items={items}  onChange={onChange}/>

    </Container>
    <ConnectionsModal visible={isConnectionsModalVisible} onClose={() => setIsConnectionsModalVisible(false)} />
    </>
  );
};

export default DatasetsPage;
