import React,{ lazy, useState, useEffect }from 'react';
import { Dataset } from '../types/dataset';
import { Category } from '../types/category';
import { Row, Col, Empty, Typography, Button, Pagination, Checkbox, Card } from 'antd';
import { useNavigate } from 'react-router-dom';
import { ArrowRightOutlined } from '@ant-design/icons';
import { getCategories } from '../api/category.api';
import { withTranslation } from "react-i18next";
import { useTranslation } from 'react-i18next';
import { readUser } from '../services/localStorage.service';


const SearchInput = lazy(() => import("./SearchInput"));
const DatasetCard = lazy(() => import("./Dataset"));
const CardTitle = lazy(() => import("./CardTitle"));

interface DatasetsListProps {
    datasets: Dataset[];
    onSearch: (query: string) => void;
    title?: string;
    total?: number;
    page?: number;
    pageSize?: number;
    categories?: number[];
    onCategoryChange?: (categories: number[]) => void;
    setPage?: (page: number) => void;
}

const DatasetsList = ({ datasets, onSearch, title = '', total=0, page=1,pageSize=20,categories: selectedCategoriesProp = [],
    onCategoryChange, setPage}: DatasetsListProps) => {
    //navigate("/dataset/1") using react-router-dom history
    const navigate = useNavigate();
    const [categories, setCategories] = useState<Category[]>([]);
    const [selectedCategories, setSelectedCategories] = useState<number[]>([]);
    const { t } = useTranslation();
    const user = readUser();

      useEffect(() => {
            // Fetch categories from the API
            getCategories()
                .then((response) => {
                    setCategories(response);
                })
                .catch((error) => {
                    console.error('Error fetching categories:', error);
                });
        }
        , []);


    const handleDatasetClick = (slug: string) => {
        // navigate(`/dataset/${datasetUid}`);
        navigate('/datasets/' + slug);
    };


   useEffect(() => {
        setSelectedCategories(selectedCategoriesProp);
    }, [selectedCategoriesProp]);

    const handleCategoryChange = (checkedValues: number[]) => {
        setSelectedCategories(checkedValues as number[]);
        if (onCategoryChange) {
            onCategoryChange(checkedValues as number[]);
        }
    };

    const handlePageChange = (page: number) => {
        if (setPage) {
            setPage(page);
        }
    }

    return (
        <div>       
       
        <SearchInput placeholder={t("Search datasets...")} onSearch={onSearch} />
        {title &&  <h6 style={{ fontSize: '1.2rem', marginTop: '20px'}}> <ArrowRightOutlined /> {title}</h6>}
       
        <Row gutter={16} style={{ marginTop: "20px", marginBottom: "20px" }}>
          <Col span={6} lg={6} md={6} sm={6} xs={24} style={{ display: 'none'}}>
              <Card title={<CardTitle title='Categories' level={5} />}>
              <Checkbox.Group
                style={{ width: "100%" }}
                value={selectedCategories}
                onChange={handleCategoryChange}
              >
                <Row>
                    {categories.map((category) =>(
                        <Col span={24} key={category.id} style={{ marginBottom: 8 }}>
                        <Checkbox value={category.id}>{category.name}</Checkbox>
                      </Col>
                        )) }
                </Row>
          </Checkbox.Group>
          </Card>
          </Col>
          <Col span={24}>
          <Row gutter={16}>

            

                    {/* check if datasets is empty else show list of the datasaet */}
                {datasets.length === 0 && (
                  <Col span={24} style={{ marginBottom: "20px" }}>
                    <Empty
                    style={{ marginTop: "20px", marginBottom: "20px", height: "50vh" }}
                    image="https://gw.alipayobjects.com/zos/antfincdn/ZHrcdLPrvN/empty.svg"
                    styles={{ image: { height: 60 } }}
                    description={
                      <Typography.Text>
                        {t('You have not created any datasets yet.')} <br />
                      {t('Click the button below to create a new dataset.')}
                      </Typography.Text>
                    }
                  >
                    {
                      user ? (
                        <Button style={{marginTop: '20px', borderRadius: '10px'}} onClick={() => {navigate('/new-dataset')}} type="primary" size='large'>{t('Create Dataset')}</Button>
                      ) : (
                        <Button style={{marginTop: '20px', borderRadius: '10px'}} onClick={() => {navigate('/login')}} type="primary" size='large'>{t('Login to create dataset')}</Button>
                      )
                    }
                    {/* <Button style={{marginTop: '20px', borderRadius: '10px'}} onClick={() => {navigate('/new-dataset')}} type="primary" size='large'>{t('Add your first dataset')}</Button> */}
                  </Empty>
                    </Col>
                )}
          

        
        {/* check if datasets is not empty */}

             {datasets.length > 0 && (
            <>
                {datasets.map((dataset) => (
                    <Col xs={24}  // 1 column on extra small screens
                        sm={12}  // 2 columns on small screens
                        md={4}   // 3 columns on medium screens
                        lg={4}   // 4 columns on large screens
                        key={dataset.id} style={{ marginBottom: "20px" }}>
                        <DatasetCard
                            dataset={dataset}
                            onClick={() => handleDatasetClick(dataset.slug)}
                            // imageUrl={dataset.imageUrl}
                            // link={dataset.link}
                        />
                    </Col>
                ))}
                <Col span={24}>
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: '20px' }}>
              <Pagination defaultCurrent={1} total={total} pageSize={pageSize} current={page} onChange={handlePageChange} />
            </div>
            </Col>
            </>
)}
         
        </Row>
        </Col>
        </Row>
  
      
      </div>
    );
};

export default withTranslation()(DatasetsList);