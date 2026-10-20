import React, {lazy} from 'react';
import { Modal, Button, Typography, Input, message, Alert } from 'antd';
import { useSelector } from "react-redux";
import { useTranslation } from 'react-i18next';



const { Paragraph } = Typography;

interface TokenModalProps {
    visible: boolean;
    onClose: () => void;
}

const CardTitle = lazy(() => import("./CardTitle"));

const TokenModal: React.FC<TokenModalProps> = ({ visible, onClose }) => {
    const { token } = useSelector((state: { auth: { token: string } }) => state.auth);
    const [tokenCopied, setTokenCopied] = React.useState(false);
    const { t } = useTranslation();
    
    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(token);
            setTokenCopied(true);
            message.success('Token copied to clipboard!');
        } catch {
            message.error('Failed to copy token.');
        }
    };

    return (
        <Modal
            title={<CardTitle title={t("Your Access Token")} />}
            open={visible}
            onCancel={onClose}
            footer={[
                <Button key="copy" type="primary" onClick={handleCopy}>
                    {t('Copy Token')}
                </Button>,
                <Button key="close" onClick={onClose}>
                   {t('Close')}
                </Button>,
            ]}
            centered
        >
        
            <Input.TextArea
                value={token}
                readOnly
                autoSize={{ minRows: 2 }}
                style={{ marginBottom: 16 }}
            />
            <Paragraph type="warning">
                {t('Please keep your token secure. Do not share it with anyone.')}
            </Paragraph>
            {tokenCopied && (
                <Alert
                    message={t("Token Copied")}
                    description={t("Your access token has been copied to the clipboard.")}
                    type="success"
                    showIcon
                    style={{ marginTop: 16 }}
                />
            )}
        </Modal>
    );
};

export default TokenModal;