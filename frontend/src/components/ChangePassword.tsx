import React, { useState, lazy } from 'react';
import { Modal, Form, Input, message, Alert } from 'antd';
import { setNewPassword } from '../api/auth.api';

interface ChangePasswordProps {
    visible: boolean;
    onClose?: () => void;
    // onChangePassword: (oldPassword: string, newPassword: string) => Promise<void>;
}

const CardTitle = lazy(() => import("./CardTitle"));

const ChangePassword: React.FC<ChangePasswordProps> = ({
    visible,
    onClose,
    // onChangePassword,
}) => {

    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [showForm, setShowForm] = useState(true);

    const handleOk = async () => {
        try {
            const values = await form.validateFields();
            setLoading(true);
            setNewPassword(values)
                .then((response: any) => {
                    if (response && response.message) {
                        message.success(response.message);
                        setShowForm(false);
                        form.resetFields();
                        // if (onClose) {
                        //     onClose();
                        // }
                    }
                }
                ).catch((error) => {
                    message.error(error.message);
                    setError(error.message);
                });
            // await onChangePassword(values.oldPassword, values.newPassword);
            
        } catch (error) {
            if (error instanceof Error) {
                message.error(error.message);
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal
            title={<CardTitle title={"Change Password"} />}
            open={visible}
            onOk={handleOk}
            onCancel={() => {
                form.resetFields();
                // close the modal
                // setVisible(false);
                setShowForm(true);
                if (onClose){
                    onClose();
                }
            }}
            confirmLoading={loading}
            // show ok only when showForm is true
            okButtonProps={{ disabled: !showForm }}
            okText="Change Password"
        >
            {showForm && (
            <Form
                form={form}
                layout="vertical"
                name="change_password_form"
                initialValues={{}}
            >
                {error && (
                    <Alert
                        message={error}
                        type="error"
                        showIcon
                        closable
                        onClose={() => setError("")}
                        style={{ marginBottom: '20px' }}
                    />
                )}

                <Form.Item
                    label="Old Password"
                    name="oldPassword"
                    rules={[{ required: true, message: 'Please input your old password!' }]}
                >
                    <Input.Password size='large' />
                </Form.Item>
                <Form.Item
                    label="New Password"
                    name="newPassword"
                    rules={[
                        { required: true, message: 'Please input your new password!' },
                        { min: 8, message: 'Password must be at least 8 characters.' },
                    ]}
                >
                    <Input.Password size='large' />
                </Form.Item>
                <Form.Item
                    label="Confirm New Password"
                    name="confirmPassword"
                    dependencies={['newPassword']}
                    rules={[
                        { required: true, message: 'Please confirm your new password!' },
                        ({ getFieldValue }) => ({
                            validator(_, value) {
                                if (!value || getFieldValue('newPassword') === value) {
                                    return Promise.resolve();
                                }
                                return Promise.reject(
                                    new Error('The two passwords do not match!')
                                );
                            },
                        }),
                    ]}
                >
                    <Input.Password  size='large' />
                </Form.Item>
            </Form>
            )}

            {!showForm && (
                <Alert

                    description="Your password has been changed successfully. You can now log in with your new password."
                    type="success"
                    message="Password changed successfully"
                    showIcon
                    closable
                    onClose={() =>  {
                        if (onClose){
                            onClose();
                            setShowForm(true);
                        }
                    }}
                    style={{ marginBottom: '20px' }}
                />
            )}
        </Modal>
    );
};

export default ChangePassword;