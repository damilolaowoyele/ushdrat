import { Empty, TreeDataNode } from "antd";
import DirectoryTree, { DirectoryTreeProps } from "antd/es/tree/DirectoryTree";
import { t } from "i18next";
import React, { useEffect, useState } from "react";
import { DatasetDetails } from "../types/dataset";
import { getColumnIcon } from "../components/DataTypeIcon";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faDatabase } from "@fortawesome/free-solid-svg-icons";

export type DatasetViewProps = {
    dataset: DatasetDetails | null;
};

const DatasetTree: React.FC<DatasetViewProps> = ({ dataset }) => {
    const [treeData, setTreeData] = useState<TreeDataNode[]>([]);

    useEffect(() => {
        if (!dataset) {
            setTreeData([]);
            return;
        }
            // update treeData based on dataset structure
        const updatedTreeData: TreeDataNode[] = dataset.columns.map((column, index) => ({
            title: column.name,
            key: `column-${index}`,
            isLeaf: true,
            icon: getColumnIcon(column.data_type),
        }));
        setTreeData([
            {
                title: dataset.slug,
                key: 'root',
                children: updatedTreeData,
                icon: <FontAwesomeIcon icon={faDatabase} />,
            }
        ]);
    }, [dataset]);

      const onSelect: DirectoryTreeProps['onSelect'] = (keys, info) => {
            console.log('Trigger Select', keys, info);
        };

        const onExpand: DirectoryTreeProps['onExpand'] = (keys, info) => {
            console.log('Trigger Expand', keys, info);
        };

       const renderSchema = (): React.ReactNode => {
        if (!dataset) {
            return (
                <Empty
                    description={
                        <>
                            <strong>{t("No dataset selected.")}</strong> <br />
                            <span>
                                {t("Please select a dataset to view its schema.")}
                            </span>
                        </>
                    }
                />
            );
        }
        return (
            <DirectoryTree
                multiple
                // draggable
                defaultExpandAll
                onSelect={onSelect}
                onExpand={onExpand}
                treeData={treeData}
                expandedKeys={['root']}
            />
        );
      };

    return(
        <>
            {renderSchema()}
        </>
    
)};

export default DatasetTree;