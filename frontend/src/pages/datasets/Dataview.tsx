import { useParams } from 'react-router-dom';
import { DatasetDetails } from '../../types/dataset';
import React, { lazy, useState, useEffect, useMemo, useRef } from 'react';
import { Button, Card, Col, Row, Tabs, Tag, Skeleton, Input, MenuProps, Checkbox, List, TabsProps, TreeProps, Tree, Spin, TreeDataNode, Space } from 'antd';
import { ReloadOutlined } from '@ant-design/icons';
import { BarChartOutlined, DownOutlined, SearchOutlined, ShareAltOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Dropdown } from 'antd';
import AppSubMenu from '../../components/AppSubMenu';
import ShareModal from '../../components/ShareModal';
import { httpApi } from '../../api/http.api';
import { DataElement, Indicator, OrganisationUnit } from '../../types/data_source';
import crudService from '../../api/crud';
import { DataNode, Key } from '@rc-component/tree/es/interface';


const Container = lazy(() => import("../../common/Container"));
const PageTitle = lazy(() => import("../../components/PageTitle"));
const TableComponent = lazy(() => import("../../components/Table"));
const CardTitle = lazy(() => import("../../components/CardTitle"));

type ItemType = 'dataElement' | 'indicator';

interface ListItem {
  key: string;          // unique across both types, e.g. "indicator:12"
  id: string | number;
  name: string;
  type: ItemType;
}



const DataviewPage: React.FC = () => {
    const [dataset, setDataset] = useState<DatasetDetails | null>(null);
    //const { id } = useParams<{ id: string }>();
    const id = 'full-analytics-dataset';
    const navigate = useNavigate();
    const [canEdit, setCanEdit] = useState<boolean>(false);
    const [loading, setLoading] = useState<boolean>(true);
    const [searchText, setSearchText] = useState('');
    const { t } = useTranslation();
    const [user, setUser] = useState<any>(null);
    const [openShareModal, setOpenShareModal] = useState<boolean>(false);
    const [data, setData] = useState<object[]>([]);
    const [page, setPage] = useState<number>(1);
    const [pageSize, setPageSize] = useState<number>(20);
    const [total, setTotal] = useState<number>(0);
    const [selectedDataElementNames, setSelectedDataElementNames] = useState<string[]>([]);
    const [searchValue, setSearchValue] = useState("");
    const [organisationUnits, setOrganisationUnits] = useState<OrganisationUnit[]>([]);
    const [checkedKeys, setCheckedKeys] = useState<Key[]>([]);
    const [expandedKeys, setExpandedKeys] = useState<Key[]>([]);
    const initialized = useRef(false);

    const dataelementService = React.useMemo(() => crudService<DataElement>(`/api/v1/data-elements`), []);
    const indicatorService = React.useMemo(() => crudService<Indicator>(`/api/v1/indicators`), []);
    const organisationUnitService = React.useMemo(() => crudService<OrganisationUnit>(`/api/v1/organisation-units`), []);

    const [items, setItems] = useState<ListItem[]>([]);
    const [selectedKeys, setSelectedKeys] = useState<string[]>([]);

    const [search, setSearch] = useState('');

    const filteredItems = useMemo(() => {
      const term = search.trim().toLowerCase();
      if (!term) return items;
      return items.filter((i) => i.name.toLowerCase().includes(term));
    }, [items, search]);

   

    const breadcrumbs = [
          { key: "/", title: <a href="/">Home</a> },
          { key: '/datasets', title: <a href="/datasets">Datasets</a> },
          { key: `/dataset/${id}`, title: 'Analytics Table' },
    ]


    useEffect(() => {
        setLoading(true);

        organisationUnitService
            .getAllUnpaginated()
            .then((items) => {
                setOrganisationUnits(items);
            })
            .catch((err) => {
                //setError(err.message || "Failed to load organisation units");
            })
            .finally(() => {
                setLoading(false);
            });
    }, [organisationUnitService]);

    const toTreeNode = (unit: OrganisationUnit): DataNode => ({
        key: String(unit.id),
        title: unit.name,
        children: unit.children?.map(toTreeNode),
        });
    
    const treeData: DataNode[] = organisationUnits.map(toTreeNode);

    
    // Collect every key in the tree
    const collectKeys = (nodes: TreeDataNode[]): Key[] =>
      nodes.flatMap((n) => [n.key, ...(n.children ? collectKeys(n.children) : [])]);

    // Runs once, when the tree data first becomes available
    useEffect(() => {
      if (!initialized.current && treeData.length > 0) {
        setCheckedKeys(collectKeys(treeData));
        setExpandedKeys([treeData[0].key]); // expand the first node
        initialized.current = true;
      }
    }, [treeData]);

    
    const filterTree = (nodes: DataNode[], query: string): DataNode[] => {
        const normalizedQuery = query.trim().toLowerCase();

        if (!normalizedQuery) {
            return nodes;
        }

        return nodes.reduce<DataNode[]>((filtered, node) => {
            const title = String(node.title).toLowerCase();
            const children = node.children
            ? filterTree(node.children, normalizedQuery)
            : [];

            if (title.includes(normalizedQuery) || children.length > 0) {
            filtered.push({
                ...node,
                children,
            });
            }

            return filtered;
        }, []);
    };
    
      const filteredTreeData = filterTree(treeData, searchValue);
    
      const onSelect: TreeProps['onSelect'] = (selectedKeys, info) => {
        console.log('selected', selectedKeys, info);
    
        // organisationUnitService.getById(Number(selectedKeys[0]))
        //     .then((unit) => {
        //         setSelectedOrganisationUnit(unit);
        //         // update form fields with the selected organisation unit's details
                
        //     })
        //     .catch((err) => {
        //         setError(err.message || "Failed to load organisation unit details");
        //     });
      };

      const onCheck: TreeProps['onCheck'] = (checkedKeys, info) => {
        console.log('onCheck', checkedKeys, info);
        setCheckedKeys(checkedKeys as Key[]);
      };

    const toggle = (key: string, checked: boolean) => {
      setSelectedKeys((prev) =>
        checked ? [...prev, key] : prev.filter((k) => k !== key)
      );
      setSelectedDataElementNames(
        items.filter((item) => selectedKeys.includes(item.key) && item.type === 'dataElement').map((item) => item.name)
      );
    };



    useEffect(() => {
      let cancelled = false;

      Promise.all([
        dataelementService.getAll('paging=false'),
        indicatorService.getAll('paging=false'),
      ])
        .then(([dataElementsRes, indicatorsRes]) => {
          if (cancelled) return;

          const combined: ListItem[] = [
            ...dataElementsRes.items.map((el) => ({
              key: `dataElement:${el.id}`,
              id: el.id as number,
              name: el.name,
              type: 'dataElement' as const,
            })),
            ...indicatorsRes.items.map((el) => ({
              key: `indicator:${el.id}`,
              id: el.id as number,
              name: el.name,
              type: 'indicator' as const,
            })),
          ];

          setItems(combined);
          setSelectedKeys(combined.map((i) => i.key)); // select all at load
        })
        .catch((error) => {
          console.error('Error fetching data elements or indicators:', error);
        });

      return () => {
        cancelled = true;
      };
    }, [dataelementService, indicatorService]);

    useEffect(() => {
        const query = `?page=${page}&pageSize=${pageSize}`;
      httpApi.get(`/api/v1/data-set-creator${query}`)
        .then((response) => {
          setData(response.data.data);
          setTotal(response.data.total);
          setLoading(false);
        })
        .catch((error) => {
          console.error('Error fetching dataset via httpApi:', error);
          setLoading(false);
        });
    }, [page, pageSize]);



      //  const unchecked = useMemo(
      //   () => dataElements.filter((el) => !selectedIds.includes(el.id as number)),
      //   [dataElements, selectedIds]
      // );

      const unchecked = useMemo(
        () => items.filter((el) => !selectedKeys.includes(el.key)),
        [items, selectedKeys]
      );



      const dropdownMenuItems: MenuProps['items'] = [

        {
          key: 'visualize',
          label: (
            <span onClick={() => navigate('/visualize/' + id)}>
              <BarChartOutlined /> {t('Visualize')}
            </span> 
          ),
        },
        {
          key: 'share',
          disabled: user ? !user.id : true,
          label: (
            <span onClick={() => {
              setOpenShareModal(true);
              // console.log("share clicked");
            }}>
              <ShareAltOutlined /> {t('Share')}
            </span>
          ),
        },
       
      ];

      const tabItems: TabsProps['items'] = [
      {
        key: 'metadata',
        label: 'Metadata',
        children: (
          <>
            <Input.Search
              placeholder="Search data elements and indicators"
              allowClear
              size='large'
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{  marginBottom: 12 }}
            />

            <div style={{ maxHeight: '81vh', overflowY: 'auto' }}>
              <List
                dataSource={filteredItems}
                rowKey="key"
                renderItem={(item) => (
                  <List.Item>
                    <Checkbox
                      checked={selectedKeys.includes(item.key)}
                      onChange={(e) => toggle(item.key, e.target.checked)}
                    >
                      {item.name}
                    </Checkbox>
                    <Tag color={item.type === 'indicator' ? 'blue' : 'green'}>
                      {item.type === 'indicator' ? 'Indicator' : 'Data element'}
                    </Tag>
                  </List.Item>
                )}
              />
            </div>
          </>
        ),
      },
      {
        key: 'orgunits',
        label: 'Organisations',
        children: (
          <>
             {!loading && (
                <Input
                    allowClear
                    suffix={<SearchOutlined />}
                    size="large"
                    placeholder="Search organisation units"
                    value={searchValue}
                    onChange={(event) => setSearchValue(event.target.value)}
                    style={{ marginBottom: 16 }}
                />
            )}

            {loading ? (
                <Spin />
            ) : (
               <div
                style={{
                    width: "100%",
                    overflowX: "auto",
                    overflowY: "auto",
                    height: "70vh",
                }}
                >
                <Tree
                    checkable
                    treeData={filteredTreeData}
                     checkedKeys={checkedKeys}
                     //expandedKeys={expandedKeys}
                    blockNode
                    showLine
                    style={{
                        width: "max-content",
                        minWidth: "100%",
                    }}
                    onSelect={onSelect}
                    onCheck={onCheck}
                />
                </div>
            )}
          </>
        ),
      },
    ];

      const menuItems: MenuProps['items'] = [
    {
        key: 'from-file',
        label: t('From File'),
        onClick: () => navigate("/metadata/datasource-from-file"),
    },

    {
      key: 'from-dhis2',
      label: t('From DHIS2'),
      onClick: () => navigate("/dataset-from-dhis"),
    },

  ];

    const headerControls = (
     <Space>
       {/* Add any header controls here */}
       <Button icon={<ReloadOutlined />} 
       onClick={()=>{
                  setLoading(true);
                  httpApi.post(`/api/v1/data-set-creator`)
                  .then(() => {
                   
                    setLoading(false);
                  })
                  .catch((error) => {
                    console.error('Error fetching dataset via httpApi:', error);
                    setLoading(false);
                  });
       }}>{t('Refresh Data')}</Button>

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
      <AppSubMenu customBreadcrumb={breadcrumbs} control={headerControls} />
        <>
            <style>
        {`
            .ant-card-head {
              border-bottom: 1px solid #cccccc;
            }
              .ant-descriptions-item-label { 
                font-weight: bold;
              }
              
                .ant-card-body {
                padding: 0;
        }
               
        `}
      </style>
           

            { loading ? (
                <Skeleton active />
            ) : (
    
    <Row gutter={16} style={{ marginTop: '20px' }}>
        <Col span={18}>

        <Card
            title={<CardTitle title={t("Data Viewer")} level={5} />}
            style={{ borderRadius: '5px' }}
            styles={{ body: {padding: 0 }, header: { paddingLeft: '10px' } }}
            extra={
                                      <Dropdown
                            menu={{ items: dropdownMenuItems }}
                            placement="bottomRight"
                            trigger={['click']}
                          >
                            <Button
                              size="small"
                              type="primary"
                            >
                              {t('Actions')} <DownOutlined />
                            </Button>
                          </Dropdown>
                        }
        >
            {data && data.length > 0 && (
                    <TableComponent 
                    exclude_cols={unchecked.map(el => el.name)}
                    column_order={['facility_id', 'facility_name', 'Ward', 'LGA', 'State']} data={data || []} 
                    pagination={{ pageSize: pageSize, current: page, total: total, onChange: (page, pageSize) => { setPage(page); setPageSize(pageSize); } }} />
            )}
        </Card>
 

        </Col>
        <Col span={6}>
        <Card styles={{ body: { padding: 10 } }}>
          <Tabs defaultActiveKey="metadata" items={tabItems} type="card" />
        </Card>
           
        </Col>

        </Row>
            )}

        
            
        </>
        {canEdit && dataset && (
        <ShareModal 
          visible={openShareModal} 
          item_id={dataset?.id || 0}
          item_name={dataset?.name || ''}
          item_type='dataset'
          onCancel={() => setOpenShareModal(false)} 
           />
        )}
        </>
    );
};

export default DataviewPage;