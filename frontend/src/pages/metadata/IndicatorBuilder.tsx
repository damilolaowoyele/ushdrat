import React, { useEffect, useMemo, useState } from 'react';
import {
  App as AntApp, Alert, Button, Card, Col, ConfigProvider, Divider, Empty, Flex, Input,
  InputNumber, Layout, Modal, Row, Segmented, Select, Space, Tag, Typography, theme,
  message,
} from 'antd';
import {
  PlusOutlined, SearchOutlined, DeleteOutlined, EditOutlined, CopyOutlined, EyeOutlined,
  PlayCircleOutlined, SaveOutlined, DownloadOutlined, AppstoreOutlined, CalculatorOutlined,
  DatabaseOutlined, ReloadOutlined, SettingOutlined, FileTextOutlined,
} from '@ant-design/icons';
import AppSubMenu from '../../components/AppSubMenu';
import crudService from '../../api/crud';
import { DataElement, ExpressionBlock, ExpressionBlockType, Indicator } from '../../types/data_source';

const { Text, Title } = Typography;

type ActiveTab = 'builder' | 'library' | 'simulation';
type ExpressionTab = 'numerator' | 'denominator';

type IndicatorType = 'Percentage' | 'Ratio' | 'Rate per 1,000' | 'Rate per 100,000' | 'Count';



interface ThresholdRange { min: number; max: number; color: string; label: string; }
interface Thresholds { low: ThresholdRange; warning: ThresholdRange; target: ThresholdRange; }
interface IndicatorMeta { id: string; name: string; code: string; description: string; type: IndicatorType; factor: number;  }
interface SavedIndicator extends IndicatorMeta { numerator: ExpressionBlock[]; denominator: ExpressionBlock[]; thresholds: Thresholds; status: 'Active' | 'Inactive'; lastModified: string; }
interface SimulationResult { numeratorVal: number; denominatorVal: number; calculatedVal: string; errorMsg: string | null; statusLabel: string; statusColor: string; }
interface ValidationResult { valid: boolean; error: string | null; }
type SimulationValues = Record<string, number | undefined>;




const OPERATORS = ['+', '-', '*', '/', '(', ')'];

const INDICATOR_TYPES: { value: IndicatorType; label: string; factor: number }[] = [
  { value: 'Percentage', label: 'Percentage (%)', factor: 100 },
  { value: 'Ratio', label: 'Ratio', factor: 1 },
  { value: 'Rate per 1,000', label: 'Rate per 1,000', factor: 1000 },
  { value: 'Rate per 100,000', label: 'Rate per 100,000', factor: 100000 },
  { value: 'Count', label: 'Count / Integer', factor: 1 },
];

const DEFAULT_META: IndicatorMeta = {
  id: '', name: 'New Custom Health Indicator', code: 'IND_NEW_01', 
  description: '', type: 'Percentage', factor: 100,
};
const DEFAULT_THRESHOLDS: Thresholds = {
  low: { min: 0, max: 50, color: '#ef4444', label: 'Critical' },
  warning: { min: 50, max: 75, color: '#f59e0b', label: 'Moderate' },
  target: { min: 75, max: 100, color: '#10b981', label: 'Target Met' },
};

/* ---------- pure helpers ---------- */

const validateExpression = (blocks: ExpressionBlock[]): ValidationResult => {
  if (blocks.length === 0) return { valid: true, error: null };
  let open = 0;
  let prevType: ExpressionBlockType | null = null;
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    if (b.type === 'operator') {
      if (b.value === '(') open++;
      else if (b.value === ')') {
        open--;
        if (open < 0) return { valid: false, error: 'Unmatched closing parenthesis ")"' };
      } else if (prevType === 'operator' && !['(', ')'].includes(blocks[i - 1].value)) {
        return { valid: false, error: `Invalid operator sequence around "${b.value}"` };
      }
    }
    if (i === 0 && b.type === 'operator' && ['+', '*', '/'].includes(b.value)) {
      return { valid: false, error: `Expression cannot start with operator "${b.value}"` };
    }
    prevType = b.type;
  }
  if (open !== 0) return { valid: false, error: `Unbalanced parentheses (${open > 0 ? 'missing closing' : 'extra closing'})` };
  const last = blocks[blocks.length - 1];
  if (last.type === 'operator' && last.value !== ')') return { valid: false, error: 'Expression cannot end with an operator' };
  return { valid: true, error: null };
};

const readable = (blocks: ExpressionBlock[]): string =>
  blocks.length === 0 ? 'Empty Expression' : blocks.map(b => (b.type === 'element' ? `[${b.label}]` : b.value)).join(' ');

const formulaText = (num: ExpressionBlock[], den: ExpressionBlock[], factor: number): string =>
  `(${readable(num)})${den.length > 0 ? ` / (${readable(den)})` : ''}${factor !== 1 ? ` * ${factor}` : ''}`;

const evaluateBlocks = (blocks: ExpressionBlock[], values: SimulationValues): number => {
  if (blocks.length === 0) return 0;
  const expr = blocks.map(b => {
    if (b.type === 'element') return `(${Number(values[b.value] ?? 0)})`;
    if (b.type === 'constant') return `(${Number(b.value)})`; // Number() keeps arbitrary text out of the expression
    return b.value;
  }).join('');
  try {
    const res = Number(new Function(`return (${expr});`)());
    return Number.isFinite(res) ? res : 0;
  } catch {
    return 0;
  }
};

/* ---------- small presentational pieces ---------- */

const BlockTiles: React.FC<{
  blocks: ExpressionBlock[]; emptyText: string; elementColor: string; onRemove: (id: string) => void;
}> = ({ blocks, emptyText, elementColor, onRemove }) => (
  <Flex wrap gap={8} align="center" style={{ minHeight: 56, padding: 8, border: '1px dashed rgba(255,255,255,0.15)', borderRadius: 8 }}>
    {blocks.length === 0 ? (
      <Text type="secondary" italic>{emptyText}</Text>
    ) : blocks.map(b => (
      <Tag
        key={b.id}
        closable
        onClose={(e) => { e.preventDefault(); onRemove(b.id); }}
        color={b.type === 'element' ? elementColor : b.type === 'constant' ? 'green' : 'default'}
        style={{ margin: 0, fontFamily: b.type === 'element' ? undefined : 'monospace', fontSize: 13, padding: '3px 8px' }}
      >
        {b.label || b.value}
      </Tag>
    ))}
  </Flex>
);

const ThresholdRow: React.FC<{
  range: ThresholdRange; dot: string; openEnded?: boolean; onChange: (r: ThresholdRange) => void;
}> = ({ range, dot, openEnded, onChange }) => (
  <Space.Compact block>
    <span style={{ width: 28, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
      <span style={{ width: 10, height: 10, borderRadius: '50%', background: dot }} />
    </span>
    <Input size="small" value={range.label} onChange={e => onChange({ ...range, label: e.target.value })} style={{ flex: 2 }} />
    <InputNumber size="small" value={range.min} onChange={v => onChange({ ...range, min: v ?? 0 })} controls={false} style={{ flex: 1 }} />
    {openEnded
      ? <Input size="small" disabled value="+" style={{ width: 32, textAlign: 'center' }} />
      : <InputNumber size="small" value={range.max} onChange={v => onChange({ ...range, max: v ?? 0 })} controls={false} style={{ flex: 1 }} />}
  </Space.Compact>
);

/* ---------- main component ---------- */

function IndicatorBuilderInner() {
  const [messageApi, contextHolder] = message.useMessage();

  const [activeTab, setActiveTab] = useState<ActiveTab>('library');
  const [dataElements, setDataElements] = useState<DataElement[]>([]);
  const [savedIndicators, setSavedIndicators] = useState<Indicator[]>([]);

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const [activeExpressionTab, setActiveExpressionTab] = useState<ExpressionTab>('numerator');
  const [indicatorMeta, setIndicatorMeta] = useState<IndicatorMeta>(DEFAULT_META);
  const [numeratorBlocks, setNumeratorBlocks] = useState<ExpressionBlock[]>([]);
  const [denominatorBlocks, setDenominatorBlocks] = useState<ExpressionBlock[]>([]);
  const [thresholds, setThresholds] = useState<Thresholds>(DEFAULT_THRESHOLDS);

  const [exportOpen, setExportOpen] = useState(false);
  const [constantInput, setConstantInput] = useState<number | null>(null);
  const [simulationValues, setSimulationValues] = useState<SimulationValues>({});


  const numValidation = useMemo(() => validateExpression(numeratorBlocks), [numeratorBlocks]);
  const denValidation = useMemo(() => validateExpression(denominatorBlocks), [denominatorBlocks]);

  const dataelementService = React.useMemo(() => crudService<DataElement>(`/api/v1/data-elements`), []);
  const indicatorService = React.useMemo(() => crudService<Indicator>(`/api/v1/indicators`), []);

  useEffect(() => {
    const querystring = 'paging=false';
    dataelementService.getAll(querystring).then((response) => setDataElements(response.items));

    indicatorService.getAll('paging=false').then((response) => setSavedIndicators(response.items));
  }, [dataelementService]);

  const filteredElements = useMemo(() => {
    const q = searchTerm.toLowerCase();
    return dataElements.filter(de =>
      (de.name.toLowerCase().includes(q) || de.description.toLowerCase().includes(q)) );
  }, [dataElements, searchTerm, selectedCategory]);

  const simulationResult = useMemo<SimulationResult>(() => {
    const numVal = evaluateBlocks(numeratorBlocks, simulationValues);
    const denVal = denominatorBlocks.length > 0 ? evaluateBlocks(denominatorBlocks, simulationValues) : 1;
    let errorMsg: string | null = null;
    let rawVal = 0;
    if (denominatorBlocks.length > 0 && denVal === 0) errorMsg = 'Division by zero in denominator';
    else rawVal = (numVal / (denVal || 1)) * (Number(indicatorMeta.factor) || 1);

    let statusLabel = 'Normal';
    let statusColor = '#6b7280';
    if (!errorMsg) {
      const { low, warning, target } = thresholds;
      const hit = rawVal <= low.max && rawVal >= low.min ? low
        : rawVal <= warning.max && rawVal >= warning.min ? warning
        : rawVal >= target.min ? target : null;
      if (hit) { statusLabel = hit.label; statusColor = hit.color; }
    }
    return { numeratorVal: numVal, denominatorVal: denVal, calculatedVal: rawVal.toFixed(2), errorMsg, statusLabel, statusColor };
  }, [numeratorBlocks, denominatorBlocks, simulationValues, indicatorMeta.factor, thresholds]);

  const patchMeta = (patch: Partial<IndicatorMeta>) => setIndicatorMeta(m => ({ ...m, ...patch }));

  /* block manipulation */
  const addBlock = (type: ExpressionBlockType, value: string, label?: string) => {
    const block: ExpressionBlock = {
      id: `blk_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, type, value, label: label ?? value,
    };
    const setter = activeExpressionTab === 'numerator' ? setNumeratorBlocks : setDenominatorBlocks;
    setter(prev => [...prev, block]);
  };
  const removeBlock = (id: string, section: ExpressionTab) =>
    (section === 'numerator' ? setNumeratorBlocks : setDenominatorBlocks)(prev => prev.filter(b => b.id !== id));
  const clearExpression = (section: ExpressionTab) =>
    (section === 'numerator' ? setNumeratorBlocks : setDenominatorBlocks)([]);

  const loadSampleValues = () => {
    const vals: SimulationValues = {};
    [...numeratorBlocks, ...denominatorBlocks].forEach(b => {
      if (b.type === 'element' && !vals[b.value]) vals[b.value] = Math.floor(Math.random() * 800) + 100;
    });
    setSimulationValues(vals);
    message.success('Loaded sample values for each data element');
  };

  const handleSave = () => {
    if (!indicatorMeta.name.trim()) return message.warning('Please provide an indicator name.');
    if (numeratorBlocks.length === 0) return message.warning('Numerator expression cannot be empty.');
    if (!numValidation.valid) return message.error(`Fix numerator error: ${numValidation.error}`);
    if (denominatorBlocks.length > 0 && !denValidation.valid) return message.error(`Fix denominator error: ${denValidation.error}`);

    const next: SavedIndicator = {
      ...indicatorMeta,
      id: indicatorMeta.id || `IND_${Date.now().toString().slice(-4)}`,
      numerator: numeratorBlocks, denominator: denominatorBlocks, thresholds,
      status: 'Active', lastModified: new Date().toISOString().split('T')[0],
    };

     console.log('Saving indicator:', next);

      const idx = savedIndicators.findIndex(i => i.id === next.id);
      if (idx >= 0) {
        // update existing indicator
        indicatorService.update(idx, next).then(() => {
          setSavedIndicators(savedIndicators.map((i, n) => (n === idx ? next : i)));
          message.success('Indicator updated');
        }).catch(() => {
          message.error('Failed to update indicator on the server');
        });

       
      } else {
        // add new indicator
        indicatorService.create(next).then(() => {
          setSavedIndicators([next, ...savedIndicators]);
          patchMeta({ id: next.id });
          message.success('Indicator saved');
        }).catch(() => {
          message.error('Failed to save indicator to the server');
        });
       
      }

    

    
  };

  const loadIndicator = (ind: Indicator, asCopy: boolean) => {
    setIndicatorMeta({
      id: asCopy ? '' : ind.id as string,
      name: asCopy ? `${ind.name} (Copy)` : ind.name,
      code: asCopy ? `${ind.code}_COPY` : ind.code,
       description: ind.description, type: ind.type, factor: ind.factor,
    });
    setNumeratorBlocks([...(ind.numerator || [])]);
    setDenominatorBlocks([...(ind.denominator || [])]);
    setActiveTab('builder');
    message.info(asCopy ? 'Cloned indicator configuration' : `Loaded "${ind.name}" into the formula builder`);
  };

  const startNew = () => {
    setIndicatorMeta({ ...DEFAULT_META });
    setNumeratorBlocks([]);
    setDenominatorBlocks([]);
    setActiveTab('builder');
  };

  const exportJson = JSON.stringify(
    { indicator: { ...indicatorMeta, numerator: numeratorBlocks, denominator: denominatorBlocks, thresholds } }, null, 2);

  const copyJson = async () => {
    try {
      await navigator.clipboard.writeText(exportJson);
      message.success('JSON copied to clipboard');
    } catch {
      message.error('Could not access the clipboard');
    }
  };

  const formula = formulaText(numeratorBlocks, denominatorBlocks, indicatorMeta.factor);
  const simElements = [...numeratorBlocks, ...denominatorBlocks]
    .filter(b => b.type === 'element')
    .filter((b, i, all) => all.findIndex(t => t.value === b.value) === i);

  /* ---------- panels ---------- */

  const elementLibrary = (
    <Card
      size="small"
      title={<Space><DatabaseOutlined />Data Elements<Tag>{filteredElements.length}</Tag></Space>}
      styles={{ body: { display: 'flex', flexDirection: 'column', gap: 12, height: 720 } }}
    >
      <Input
        allowClear prefix={<SearchOutlined />} placeholder="Search metrics or code..."
        value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
      />

      <div>
        <Text type="secondary" style={{ fontSize: 12 }}>Clicking an element inserts it into:</Text>
        <Segmented
          block size="small" style={{ marginTop: 4 }}
          value={activeExpressionTab}
          onChange={v => setActiveExpressionTab(v as ExpressionTab)}
          options={[{ value: 'numerator', label: 'Numerator' }, { value: 'denominator', label: 'Denominator' }]}
        />
      </div>
      <div style={{ flex: 1, overflowY: 'auto' }}>
        {filteredElements.length === 0 ? (
          <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No data elements match your filters" />
        ) : (
          <Space orientation="vertical" size={8} style={{ width: '100%' }}>
            {filteredElements.map(de => (
              <Card key={de.id} size="small" hoverable onClick={() => addBlock('element', String(de.id!), de.name)}>
                <Flex justify="space-between" align="start">
                  <Text strong>{de.name}</Text>
                  <PlusOutlined />
                </Flex>
              
                <Text type="secondary" style={{ fontSize: 12, display: 'block' }}>{de.description}</Text>
              </Card>
            ))}
          </Space>
        )}
      </div>
    </Card>
  );

  const canvas = (
    <Space orientation="vertical" size={16} style={{ width: '100%' }}>
      <Card size="small" title={<Space><CalculatorOutlined />Operators and constants</Space>}
        extra={<Text type="secondary">Targeting: <Text strong>{activeExpressionTab}</Text></Text>}>
        <Flex wrap gap={8} align="center">
          {OPERATORS.map(op => (
            <Button key={op} onClick={() => addBlock('operator', op)} style={{ fontFamily: 'monospace', fontWeight: 700 }}>{op}</Button>
          ))}
          <Space.Compact style={{ marginLeft: 'auto' }}>
            <InputNumber
              placeholder="e.g. 100" value={constantInput} onChange={setConstantInput} style={{ width: 110 }}
              onPressEnter={() => { if (constantInput !== null) { addBlock('constant', String(constantInput)); setConstantInput(null); } }}
            />
            <Button
              disabled={constantInput === null}
              onClick={() => { if (constantInput !== null) { addBlock('constant', String(constantInput)); setConstantInput(null); } }}
            >
              Add constant
            </Button>
          </Space.Compact>
        </Flex>
      </Card>

      <Card size="small" title="Formula canvas">
        <Space orientation="vertical" size={12} style={{ width: '100%' }}>
          <Card
            size="small" onClick={() => setActiveExpressionTab('numerator')}
            style={{ borderColor: activeExpressionTab === 'numerator' ? '#6366f1' : undefined, borderWidth: 2 }}
            title={<Space><Tag color="geekblue">Numerator</Tag>{!numValidation.valid && <Text type="danger" style={{ fontSize: 12 }}>{numValidation.error}</Text>}</Space>}
            extra={<Button size="small" type="text" danger icon={<DeleteOutlined />} onClick={e => { e.stopPropagation(); clearExpression('numerator'); }}>Clear</Button>}
          >
            <BlockTiles blocks={numeratorBlocks} elementColor="geekblue" onRemove={id => removeBlock(id, 'numerator')}
              emptyText="No elements in the numerator. Click a data element or operator to add it." />
          </Card>

          <Divider style={{ margin: 0 }}><Text type="secondary">divided by</Text></Divider>

          <Card
            size="small" onClick={() => setActiveExpressionTab('denominator')}
            style={{ borderColor: activeExpressionTab === 'denominator' ? '#6366f1' : undefined, borderWidth: 2 }}
            title={<Space><Tag color="cyan">Denominator</Tag><Text type="secondary" style={{ fontSize: 12 }}>Optional for simple counts</Text>
              {!denValidation.valid && <Text type="danger" style={{ fontSize: 12 }}>{denValidation.error}</Text>}</Space>}
            extra={<Button size="small" type="text" danger icon={<DeleteOutlined />} onClick={e => { e.stopPropagation(); clearExpression('denominator'); }}>Clear</Button>}
          >
            <BlockTiles blocks={denominatorBlocks} elementColor="cyan" onRemove={id => removeBlock(id, 'denominator')}
              emptyText="Denominator is empty (defaults to 1)." />
          </Card>

          <Card size="small" type="inner"
            title={<Space><EyeOutlined />Expression preview</Space>}
            extra={<Text code>× {indicatorMeta.factor}</Text>}>
            <Text code style={{ wordBreak: 'break-all', whiteSpace: 'normal' }}>{formula}</Text>
          </Card>
        </Space>
      </Card>
    </Space>
  );

  const metadata = (
    <Card size="small" title={<Space><SettingOutlined />Metadata and type</Space>}>
      <Space orientation="vertical" size={12} style={{ width: '100%' }}>
        <div>
          <Text strong>Indicator name *</Text>
          <Input value={indicatorMeta.name} onChange={e => patchMeta({ name: e.target.value })} placeholder="e.g. ANC 1st Visit Coverage" />
        </div>
        <Row gutter={8}>
          <Col span={12}>
            <Text strong>Short code</Text>
            <Input value={indicatorMeta.code} onChange={e => patchMeta({ code: e.target.value })} style={{ fontFamily: 'monospace' }} />
          </Col>
          
        </Row>
        <div>
          <Text strong>Indicator type</Text>
          <Select
            style={{ width: '100%' }} value={indicatorMeta.type} options={INDICATOR_TYPES}
            onChange={(v: IndicatorType) => patchMeta({ type: v, factor: INDICATOR_TYPES.find(t => t.value === v)?.factor ?? 1 })}
          />
        </div>
        <div>
          <Text strong>Factor / multiplier</Text>
          <InputNumber style={{ width: '100%' }} value={indicatorMeta.factor} onChange={v => patchMeta({ factor: v ?? 1 })} />
        </div>
        <div>
          <Text strong>Description</Text>
          <Input.TextArea rows={2} value={indicatorMeta.description} onChange={e => patchMeta({ description: e.target.value })}
            placeholder="Purpose or clinical interpretation..." />
        </div>


        {/* <Divider style={{ margin: 0 }} />
        <div>
          <Text strong>Threshold alert ranges</Text>
          <Space orientation="vertical" size={6} style={{ width: '100%', marginTop: 6 }}>
            <ThresholdRow range={thresholds.low} dot="#ef4444" onChange={r => setThresholds({ ...thresholds, low: r })} />
            <ThresholdRow range={thresholds.warning} dot="#f59e0b" onChange={r => setThresholds({ ...thresholds, warning: r })} />
            <ThresholdRow range={thresholds.target} dot="#10b981" openEnded onChange={r => setThresholds({ ...thresholds, target: r })} />
          </Space>
        </div> */}

        <Button type="primary" icon={<SaveOutlined />} onClick={handleSave}>Save indicator</Button>
      </Space>
    </Card>
  );

  const simulation = (
    <Card
      style={{ maxWidth: 900, margin: '0 auto' }}
      title={<Space><PlayCircleOutlined style={{ color: '#10b981' }} />Test run and simulation</Space>}
      extra={<Button icon={<ReloadOutlined />} onClick={loadSampleValues}>Generate random values</Button>}
    >
      <Text type="secondary">Enter sample values for each data element to see the indicator result.</Text>
      <Card size="small" type="inner" style={{ margin: '12px 0 20px' }}
        title={`${indicatorMeta.name} (${indicatorMeta.code})`}>
        <Text code style={{ whiteSpace: 'normal' }}>{formula}</Text>
      </Card>

      <Title level={5}>Data element inputs</Title>
      {simElements.length === 0 ? (
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No data elements in the formula yet. Add some in the Formula Builder." />
      ) : (
        <Row gutter={[12, 12]}>
          {simElements.map(b => (
            <Col key={b.value} xs={24} md={12}>
              <Card size="small">
                <Flex justify="space-between" align="center" gap={8}>
                  <div>
                    <Text strong style={{ display: 'block' }}>{b.label}</Text>
                    <Text type="secondary" code style={{ fontSize: 11 }}>{b.value}</Text>
                  </div>
                  <InputNumber
                    style={{ width: 120 }} placeholder="0" value={simulationValues[b.value] ?? null}
                    onChange={v => setSimulationValues({ ...simulationValues, [b.value]: v ?? undefined })}
                  />
                </Flex>
              </Card>
            </Col>
          ))}
        </Row>
      )}

      <Card style={{ marginTop: 24, textAlign: 'center' }}>
        <Text type="secondary">Calculated indicator result</Text>
        {simulationResult.errorMsg ? (
          <Alert style={{ marginTop: 12 }} type="error" showIcon message={simulationResult.errorMsg} />
        ) : (
          <>
            <div style={{ fontSize: 48, fontWeight: 800, fontFamily: 'monospace', margin: '8px 0' }}>
              {simulationResult.calculatedVal}
              {indicatorMeta.type === 'Percentage' && <Text type="secondary" style={{ fontSize: 16, marginLeft: 8 }}>%</Text>}
            </div>
            <Tag color={simulationResult.statusColor} style={{ fontSize: 13, padding: '2px 10px' }}>
              Threshold status: {simulationResult.statusLabel}
            </Tag>
            <Divider />
            <Space size={24} wrap style={{ justifyContent: 'center' }}>
              <Text type="secondary">Numerator: <Text strong>{simulationResult.numeratorVal}</Text></Text>
              <Text type="secondary">Denominator: <Text strong>{simulationResult.denominatorVal}</Text></Text>
              <Text type="secondary">Factor: <Text strong>×{indicatorMeta.factor}</Text></Text>
            </Space>
          </>
        )}
      </Card>
    </Card>
  );

  const library = (
    <Space orientation="vertical" size={16} style={{ width: '100%' }}>
      {/* <Flex justify="space-between" align="center">
        <div>
          <Title level={4} style={{ margin: 0 }}>Indicator repository</Title>
          <Text type="secondary">View, edit, or clone indicators in the system</Text>
        </div>
        <Button type="primary" icon={<PlusOutlined />} onClick={startNew}>Create new indicator</Button>
      </Flex> */}
      <Row gutter={[16, 16]}>
        {savedIndicators.map(ind => (
          <Col key={ind.id} xs={24} md={12} xl={8}>
            <Card
              size="small" style={{ height: '100%' }}
              title={<Tag color="blue" style={{ fontFamily: 'monospace' }}>{ind.code}</Tag>}
              extra={<Tag>{ind.type}</Tag>}
              actions={[
                <Text key="date" type="secondary" style={{ fontSize: 11 }}>Updated {ind.updated_at}</Text>,
                <Button key="clone" type="text" size="small" icon={<CopyOutlined />} onClick={() => loadIndicator(ind, true)}>Clone</Button>,
                <Button key="edit" type="text" size="small" icon={<EditOutlined />} onClick={() => loadIndicator(ind, false)}>Edit</Button>,
              ]}
            >
              <Title level={5} style={{ marginTop: 0 }}>{ind.name}</Title>
              <Text type="secondary" style={{ display: 'block', marginBottom: 12 }}>{ind.description || 'No description provided.'}</Text>
              <Text code style={{ whiteSpace: 'normal', wordBreak: 'break-all' }}>{formulaText(ind.numerator, ind.denominator, ind.factor)}</Text>
              
            </Card>
          </Col>
        ))}
      </Row>
    </Space>
  );

   const breadcrumbs = [
        { key: "/", title: <a href="/">Home</a> },
        { key: "/account", title: <a href="/account">Metadata</a> },
        { key: "#", title: "Indicators" },
    ];

    const controlButtons = (
      <>


        <Segmented
          value={activeTab} onChange={v => setActiveTab(v as ActiveTab)}
          options={[
             { value: 'library', label: `Saved indicators (${savedIndicators.length})`, icon: <AppstoreOutlined /> },
            { value: 'builder', label: 'Formula builder', icon: <EditOutlined /> },
            { value: 'simulation', label: 'Test run', icon: <PlayCircleOutlined /> },
           
          ]}
        />

        <Space>
          {/* <Button icon={<DownloadOutlined />} onClick={() => setExportOpen(true)}>Export JSON</Button> */}
          {activeTab === 'library' && (
            <Button type="primary" icon={<PlusOutlined />} onClick={startNew}>Create new indicator</Button>
          )}
          
        </Space>
      </>
    );

  return (
    <>
    {contextHolder}
    <AppSubMenu customBreadcrumb={breadcrumbs} control={controlButtons} />
     {activeTab === 'builder' && (
          <Row gutter={[16, 16]} align="top">
            <Col xs={24} lg={6}>{elementLibrary}</Col>
            <Col xs={24} lg={12}>{canvas}</Col>
            <Col xs={24} lg={6}>{metadata}</Col>
          </Row>
        )}
        {activeTab === 'simulation' && simulation}
        {activeTab === 'library' && library}

        <Modal
        open={exportOpen} onCancel={() => setExportOpen(false)} width={680}
        title={<Space><FileTextOutlined />Indicator configuration JSON</Space>}
        footer={[
          <Button key="copy" type="primary" icon={<CopyOutlined />} onClick={copyJson}>Copy to clipboard</Button>,
          <Button key="close" onClick={() => setExportOpen(false)}>Close</Button>,
        ]}
      >
        <Text type="secondary">DHIS2-style indicator metadata, including thresholds.</Text>
        <pre style={{ marginTop: 12, padding: 12, maxHeight: 384, overflow: 'auto', borderRadius: 8, background: 'rgba(0,0,0,0.35)', fontSize: 12 }}>
          {exportJson}
        </pre>
      </Modal>
    </>
  );
}

export default function IndicatorBuilder() {
  return (
     <IndicatorBuilderInner />
  );
}