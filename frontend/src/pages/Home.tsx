import { lazy, useState, useEffect } from "react";
import mockDatasets from "../mock/datasets";
import IntroContent from "../content/HomeContent.json";
import MiddleBlockContent from "../content/MiddleBlockContent.json";
import { Dataset } from "../types/dataset";
import { getDatasets } from "../api/dataset.api";
import { useTranslation } from "react-i18next";

const Datasets = lazy(() => import("../components/Datasets"));
const ContentBlock = lazy(() => import("../components/HomeContent"));
const MiddleBlock = lazy(() => import("../components/MiddleBlock"));

const Home: React.FC = () => {
    
  const [datasets, setDatasets] = useState<Dataset[]>(mockDatasets);
  const [selectedCategories, setSelectedCategories] = useState<number[]>([]);
  const [query, setQuery] = useState<string>("");
  const { t } = useTranslation();

const onCategoryChange = (categories: number[]) => {
    setSelectedCategories(categories);
  };
  
    const onSearch = (value: string) => {
      setQuery(value);
    };
  
    useEffect(() => {
      getDatasets(query, selectedCategories)
        .then((data) => {
          setDatasets(data.items || []);
        })
        .catch((error) => {
          console.error("Error fetching datasets:", error);
        });
    }, [query, selectedCategories]);
    
    return(
        <div style={{
          margin: "0 10px"
        }}>
            <ContentBlock
              direction="right"
              title={IntroContent.title}
              content={IntroContent.text}
              button={IntroContent.button}
              icon="developer.png"
              id="intro"
            />

            {/* <MiddleBlock
              title={MiddleBlockContent.title}
              content={MiddleBlockContent.text}
              button={MiddleBlockContent.button}
            /> */}

            
          <div style={{ marginTop: '30px' }}/>
              <Datasets datasets={datasets} onSearch={onSearch} title={t("Featured Datasets")} categories={selectedCategories} onCategoryChange={onCategoryChange}/>
          </div>
        )};






export default Home;