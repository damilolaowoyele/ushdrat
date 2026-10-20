import React, { useEffect, useState } from "react";
import { Modal, TabsProps, Tabs, Table, Input, Typography, Button } from "antd";
import { useTranslation } from "react-i18next";
import { getDatasets, getUserDatasets } from "../api/dataset.api";
import { SearchOutlined } from "@ant-design/icons";
import { Dataset } from "../types/dataset";

const { Link } = Typography;

type DatasetModalProps = {
    visible: boolean;
    title?: string;
  
    confirmLoading?: boolean;
    onClose: () => void;
};




const DatasetModal: React.FC<DatasetModalProps> = ({
    visible,
    title = "Dataset",
    confirmLoading = false,
    onClose,
    }) => {
   
    const [datasets, setDatasets] = useState<Dataset[]>([]);
    const [query, setQuery] = useState<string>("");
    const [total, setTotal] = useState<number>(0);
    const [page, setPage] = useState<number>(1);
    const [pageSize, setPageSize] = useState<number>(10);
    const [selectedCategories, setSelectedCategories] = useState<number[]>([]);
    const { t } = useTranslation();

 
    const [userDatasets, setUserDatasets] = useState<Dataset[]>([]);
    const [userTotal, setUserTotal] = useState<number>(0);
    const [userPage, setUserPage] = useState<number>(1);
    const [userPageSize, setUserPageSize] = useState<number>(10);

   

    useEffect(() => {
        // Fetch user datasets when userQuery changes
        getUserDatasets(query, selectedCategories, userPage, userPageSize)
        .then((data) => {
            setUserDatasets(data.items || []);
            setUserTotal(data.total || 0);
            setUserPage(data.page || 1);
            setUserPageSize(data.page_size || 10);
        })
        .catch((error) => {
            console.error("Error fetching datasets:", error);
        });
    }, [query, selectedCategories, userPage, userPageSize]);

    useEffect(() => {
        getDatasets(query, selectedCategories, page, pageSize)
          .then((data) => {
            setDatasets(data.items || []);
            setTotal(data.total || 0);
            setPage(data.page || 1);
            setPageSize(data.page_size || 10);
          })
          .catch((error) => {
            console.error("Error fetching datasets:", error);
          });
      }, [query, selectedCategories, page, pageSize]);

 

    const columns = [
        {
            title: "Name",
            dataIndex: "name",
            key: "name",
            render: (text: string, record: Dataset) => (
            <Link href={`/visualize/${record.slug}`}>{text}</Link>),
        },

        {
            title: "Category",
            dataIndex: "category",
            key: "category",
        }
    ];


    const allDatasetsComponent = (
        <Table dataSource={datasets}
            columns={columns}
            rowKey="id"
            size="small"
            pagination={{
                current: page,
                pageSize: pageSize,
                total: total,
                onChange: (page, pageSize) => {
                    setPage(page);
                    setPageSize(pageSize);
                }
            }}
        >
        </Table>
    );

    const userDatasetsComponent = (
        <Table dataSource={userDatasets}
            columns={columns}
            rowKey="id"
            size="small"
            bordered
            pagination={{
                current: userPage,
                pageSize: userPageSize,
                total: userTotal,
                onChange: (page, pageSize) => {
                    setUserPage(page);
                    setUserPageSize(pageSize);
                }
            }}
        >
        </Table>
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



    return (
        <Modal
            open={visible}
            title={'Create New Chart from Dataset'}
            onCancel={onClose}
            confirmLoading={confirmLoading}
            maskClosable={false}
            width={600}
            footer={
                null
            }
        >
            <Input placeholder="Search datasets..."
             value={query}
             onChange={e => setQuery(e.target.value)}
             style={{ marginBottom: 16, marginTop: 16, width: '100%' }}
               suffix={
                    <Button 
                        type="primary" 
                        shape="circle"
                        size="small" 
                        onClick={() => {}}
                        icon={<SearchOutlined />}
                    >
                        
                    </Button>
                }
            />
             <Tabs defaultActiveKey="datasets" items={items}  />
       
        </Modal>
    );
};

export default DatasetModal;