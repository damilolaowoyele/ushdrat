import React, { FC, useEffect, useState } from "react";
import { Modal, Form, Input } from "antd";
import { Row, Col, Select, ColorPicker, Radio, InputNumber } from 'antd';
import { AlignLeftOutlined, AlignCenterOutlined, AlignRightOutlined } from '@ant-design/icons';
import { BoldOutlined, ItalicOutlined, UnderlineOutlined } from '@ant-design/icons';
import { chartFonts } from "../../chart/chartConfig";


const { TextArea } = Input;

interface DashboardTitleModalProps {
    visible: boolean;
    initialTitle?: string;
    onCancel: () => void;
    onSave: (newTitle: string, newStyle: React.CSSProperties) => void;
    confirmLoading?: boolean;
    //maxLength?: number;
    initialStyle?: React.CSSProperties;
}

type TextAlign = 'left' | 'center' | 'right' | 'justify';

const DashboardTitleModal: FC<DashboardTitleModalProps> = ({
    visible,
    initialTitle = "",
    onCancel,
    onSave,
    confirmLoading = false,
    // maxLength = 100,
    initialStyle = {
    },
}) => {
    const [form] = Form.useForm();
    const [title, setTitle] = useState(initialTitle);

    useEffect(() => {
        setTitle(initialTitle);
        // also set form field so validation/ui are in sync when modal reopens
        form.setFieldsValue({ title: initialTitle });
    }, [initialTitle, form, visible]);

    // Add these state variables for font properties
    const [fontSize, setFontSize] = useState<number>(initialStyle.fontSize ? parseInt(initialStyle.fontSize.toString()) : 14);
    const [fontFamily, setFontFamily] = useState<string>(initialStyle.fontFamily || 'Arial');
    const [fontColor, setFontColor] = useState<string>(initialStyle.color || '#000000');
    const [textAlignment, setTextAlignment] = useState<TextAlign>(initialStyle.textAlign as TextAlign || 'left' as TextAlign);
    // Add these state variables with your existing font properties
    const [isBold, setIsBold] = useState<boolean>(initialStyle.fontWeight === 'bold');
    const [isItalic, setIsItalic] = useState<boolean>(initialStyle.fontStyle === 'italic');
    const [isUnderline, setIsUnderline] = useState<boolean>(initialStyle.textDecoration === 'underline');

    useEffect(() => {
        setTextAlignment((initialStyle.textAlign as TextAlign) || 'left');
        setFontFamily(initialStyle.fontFamily || 'Arial');
        setFontSize(initialStyle.fontSize ? parseInt(initialStyle.fontSize.toString()) : 14);
        setFontColor(initialStyle.color || '#000000');
        setIsBold(initialStyle.fontWeight === 'bold');
        setIsItalic(initialStyle.fontStyle === 'italic');
        setIsUnderline(initialStyle.textDecoration === 'underline');
    }, [initialStyle, visible]);


    // Create a typed style object
    const textStyle: React.CSSProperties = {
        fontFamily: fontFamily,
        fontSize: `${fontSize}px`,
        color: fontColor,
        textAlign: textAlignment as 'left' | 'center' | 'right',
        fontWeight: isBold ? 'bold' : 'normal',
        fontStyle: isItalic ? 'italic' : 'normal',
        textDecoration: isUnderline ? 'underline' : 'none',
    };


    // const trimmed = title.trim();
    // const isPristine = trimmed === initialTitle.trim();
    // const isValid = trimmed.length > 0 && trimmed.length <= maxLength;
    // const styleChanged = 
    //     fontFamily !== (initialStyle.fontFamily || 'Arial') ||
    //     fontSize !== parseInt(initialStyle.fontSize?.toString() || '14') ||
    //     fontColor !== (initialStyle.color || '#000000') ||
    //     textAlignment !== (initialStyle.textAlign || 'left') ||
    //     isBold !== (initialStyle.fontWeight === 'bold') ||
    //     isItalic !== (initialStyle.fontStyle === 'italic') ||
    //     isUnderline !== (initialStyle.textDecoration === 'underline');

    // console.log('Current style:', styleChanged);

    //const footerOkDisabled = !isValid || isPristine || !styleChanged;

    const onFinish = () => {
        const value = (form.getFieldValue("title") ?? "").toString().trim();
        if (!value) return;
        onSave(value, textStyle);
    };

    return (
        <Modal
            title={<span style={{ fontSize: 12 }}>Edit Title</span>}
            open={visible}
            width={800}
            onCancel={onCancel}
            onOk={() => {
                form
                    .validateFields()
                    .then(() => {
                        onFinish();
                    })
                    .catch(() => {
                        // validation errors are shown by antd form
                    });
            }}
            okText="Apply"
            confirmLoading={confirmLoading}
            // okButtonProps={{ disabled: footerOkDisabled }}
        >
    <Form form={form} layout="vertical" initialValues={{ title: initialTitle }}>

                <Row gutter={8} style={{ marginBottom: 16 }}>
                    <Col span={5}>
                        <div style={{ marginBottom: 8 }}>
                <label style={{ fontSize: '12px', fontWeight: 500, color: '#666' }}>
                    Font Family
                </label>
                </div>
                <Select
                value={fontFamily}
                onChange={setFontFamily}
                style={{ width: '100%' }}
                 options={chartFonts.map(font => ({ label: font, value: font }))}
                />
            </Col>
            
            <Col span={4}>
                <div style={{ marginBottom: 8 }}>
                <label style={{ fontSize: '12px', fontWeight: 500, color: '#666' }}>
                    Font Size
                </label>
                </div>
                <InputNumber
                value={fontSize}
                onChange={(value) => setFontSize(value || 14)}
                min={8}
                max={72}
                style={{ width: '100%' }}
                addonAfter="px"
                />
            </Col>

            <Col span={4}>
                <div style={{ marginBottom: 8 }}>
                <label style={{ fontSize: '12px', fontWeight: 500, color: '#666' }}>
                    Font Color
                </label>
                </div>
                <ColorPicker
                value={fontColor}
                onChange={(color) => setFontColor(color.toHexString())}
                showText
                // style={{ width: '100%' }}
                presets={[
                    {
                    label: 'Common Colors',
                    colors: [
                        '#000000',
                        '#ffffff',
                        '#1890ff',
                        '#52c41a',
                        '#faad14',
                        '#f5222d',
                        '#722ed1',
                        '#eb2f96',
                    ],
                    },
                ]}
                />
            </Col>

            <Col span={5}>
                <div style={{ marginBottom: 8 }}>
                <label style={{ fontSize: '12px', fontWeight: 500, color: '#666' }}>
                    Text Style
                </label>
                </div>
                <div>
                <Radio.Button
                    value="bold"
                    onClick={() => setIsBold(!isBold)}
                    style={{
                    backgroundColor: isBold ? '#096B68' : 'transparent',
                    borderColor: isBold ? '#096B68' : '#d9d9d9',
                    color: isBold ? '#fff' : 'inherit'
                    }}
                >
                    <BoldOutlined />
                </Radio.Button>
                <Radio.Button
                    value="italic"
                    onClick={() => setIsItalic(!isItalic)}
                    style={{
                    backgroundColor: isItalic ? '#096B68' : 'transparent',
                    borderColor: isItalic ? '#096B68' : '#d9d9d9',
                    color: isItalic ? '#fff' : 'inherit'
                    }}
                >
                    <ItalicOutlined />
                </Radio.Button>
                <Radio.Button
                    value="underline"
                    onClick={() => setIsUnderline(!isUnderline)}
                    style={{
                    backgroundColor: isUnderline ? '#096B68' : 'transparent',
                    borderColor: isUnderline ? '#096B68' : '#d9d9d9',
                    color: isUnderline ? '#fff' : 'inherit'
                    }}
                >
                    <UnderlineOutlined />
                </Radio.Button>
                </div>
            </Col>

            <Col span={6}>
                <div style={{ marginBottom: 8 }}>
                <label style={{ fontSize: '12px', fontWeight: 500, color: '#666' }}>
                    Text Alignment
                </label>
                </div>
                <Radio.Group
                    value={textAlignment}
                    onChange={(e) => setTextAlignment(e.target.value)}
                    style={{ width: '100%' }}
                    buttonStyle="solid"
                    >
                    <Radio.Button value="left" style={{ flex: 1, textAlign: 'center' }}>
                        <AlignLeftOutlined />
                    </Radio.Button>
                    <Radio.Button value="center" style={{ flex: 1, textAlign: 'center' }}>
                        <AlignCenterOutlined />
                    </Radio.Button>
                    <Radio.Button value="right" style={{ flex: 1, textAlign: 'center' }}>
                        <AlignRightOutlined />
                    </Radio.Button>
                    </Radio.Group>
                </Col>
            </Row>
    
                <Form.Item
                    name="title"
                    // label="Dashboard title"
                    rules={[
                        { required: true, message: "Please enter a title" },
                        {
                            validator: (_, value) => {
                                const v = (value ?? "").toString().trim();
                                if (!v) return Promise.reject("Please enter a title");
                                // if (v.length > maxLength) return Promise.reject(`Title must be at most ${maxLength} characters`);
                                return Promise.resolve();
                            },
                        },
                    ]}
                >
                    {/* <TextArea
                        rows={4}
                        placeholder="Enter dashboard title"
                        maxLength={maxLength}
                        value={title}
                        onChange={(e) => {
                            setTitle(e.target.value);
                            form.setFieldsValue({ title: e.target.value });
                        }}
                        onPressEnter={() => {
                            if (!footerOkDisabled) {
                                form.submit();
                            }
                        }}
                    /> */}
                    <TextArea
                        rows={4}
                        placeholder="Enter dashboard title"
                        // maxLength={maxLength}
                        value={title}
                        onChange={(e) => {
                            setTitle(e.target.value);
                            form.setFieldsValue({ title: e.target.value });
                        }}
                        onPressEnter={() => {
                            // if (!footerOkDisabled) {
                            form.submit();
                            // }
                        }}
                        style={textStyle}
                        />
                </Form.Item>
                {/* <div style={{ textAlign: "right", color: "#888", fontSize: 8 }}>
                    {title.trim().length}/{maxLength}
                </div> */}
            </Form>
        </Modal>
    );
};

export default DashboardTitleModal;

