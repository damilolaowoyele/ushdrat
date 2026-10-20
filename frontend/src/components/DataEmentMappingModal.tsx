import { useState, useMemo } from "react";
import { Alert, Modal } from "antd";
import { InfoCircleOutlined } from "@ant-design/icons";
import { useTranslation } from "react-i18next"; // adjust to your i18n import
import SelectControl from "../common/SelectControl";
import { DataElement, DataElementMapping } from "../types/data_source";


interface DataElementMappingModalProps {
  open: boolean;
  onAdd: (mapping: DataElementMapping) => void;
  columnOptions?: { label: string; value: string | number }[];
  dataelements: DataElement[];
  onClose: () => void;
//   mappings: DataElementMapping[];
//   setMappings: React.Dispatch<React.SetStateAction<DataElementMapping[]>>;
}

const EMPTY_MAP: DataElementMapping = {
  source_column_name: "",
  data_element: "",
};

export function DataElementMappingModal({
  open,
  onAdd,
  columnOptions,
  dataelements,
  onClose,
}: DataElementMappingModalProps) {
  const { t } = useTranslation();
  const [mapping, setMapping] = useState<DataElementMapping>(EMPTY_MAP);

  // const columnOptions = useMemo(
  //   () =>
  //     columns?.map((column) => ({ label: column, value: column })) ?? [],
  //   [columns]
  // );

  const dataElementOptions = useMemo(
    () =>
      dataelements.map((element) => ({
        label: element.name,
        value: element.id as number,
      })),
    [dataelements]
  );

  const handleOk = () => {
    if (!mapping.source_column_name) return;
    onAdd(mapping);
    setMapping(EMPTY_MAP);

  };

  const handleCancel = () => {
    setMapping(EMPTY_MAP);
    onClose();
  };

  return (
    <Modal
      title={t("Data Element Mapping")}
      open={open}
      onCancel={handleCancel}
      okText={t("Add Data Element")}
      onOk={handleOk}
    >
      <Alert
        icon={<InfoCircleOutlined />}
        title={t("Data Element Mapping")}
        description={t(
          "Please select the columns that represent a data element that you want to import. Note that if the appropriate data element is not selected, this may result in incomplete or incorrect data being imported. Also note that if the data element is not indicated, a new one will be created automatically"
        )}
        type="info"
      />
      <br />

      <SelectControl
        label={t("Data field")}
        style={{ width: "100%" }}
        size="large"
        allowClear
        showSearch={{ optionFilterProp: 'label'}}
        value={mapping.source_column_name || undefined}
        onChange={(value) =>
          setMapping((current) => ({
            ...current,
            source_column_name: (value as string) ?? "",
          }))
        }
        options={columnOptions ? columnOptions : []}
      />

      <SelectControl
        label={t("Corresponding Data Element")}
        style={{ width: "100%" }}
        size="large"
        allowClear
        showSearch={{ optionFilterProp: 'label'}}
        value={mapping.data_element || undefined}
        onChange={(value) =>
          setMapping((current) => ({
            ...current,
            data_element: (value as string) ?? "",
          }))
        }
        options={dataElementOptions}
      />
    </Modal>
  );
}