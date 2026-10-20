import React, { useState } from "react";
import MetadataLayout from "../../components/MetadataLayout";
import InputControl from "../../common/InputControl";
import { Alert, Button } from "antd";
import { NewPasswordData, setNewPassword, updateProfile } from "../../api/auth.api";
import { readUser, persistUser } from "../../services/localStorage.service";
import { User } from "../../types/core";
import Container from "../../common/Container";
import AppSubMenu from "../../components/AppSubMenu";


const DatavaluesPage: React.FC = () => {

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [formPassword, setFormPassword] = useState<NewPasswordData>({
        oldPassword: "",
        newPassword: "",
        confirmPassword: "",
    });
    const user = readUser();
    const [userInfo, setUserInfo] = useState<User>({
        id: user?.id || 0,
        email: user?.email || "",
        firstName: user?.firstName || "",
        lastName: user?.lastName || "",
        username: user?.username || "",
    });
    const [message, setMessage] = useState<string | null>(null);

    const breadcrumbs = [
        { key: "/", title: <a href="/">Home</a> },
        { key: "/account", title: <a href="/account">Metadata</a> },
        { key: "#", title: "Data Values" },
    ];

    const changePassword = async () => {
        setError(null);
        setMessage(null);
        try {
            
            setLoading(true);
            setNewPassword(formPassword)
                .then((response: any) => {
                    if (response && response.message) {
                        setMessage(response.message);   
                        setFormPassword({
                            oldPassword: "",
                            newPassword: "",
                            confirmPassword: "",
                        });
                    }
                }
                ).catch((error) => {
                   
                    setError(error.message);
                });
            
        } catch (error) {
            if (error instanceof Error) {
              
            }
        } finally {
            setLoading(false);
        }
    };

    const handleProfileUpdate = async () => {
        setError(null);
        setMessage(null);
        try {
            setLoading(true);

            updateProfile(userInfo).then((response: any) => {
                if (response && response.message) {
                    setMessage(response.message);
                    persistUser(response.data);
                }
            });
        } catch (error) {
            if (error instanceof Error) {
                setError(error.message);
            }
        } finally {
            setLoading(false);
        }
    };

  return (
    <>
      <AppSubMenu customBreadcrumb={breadcrumbs} />
      <Container>
    <MetadataLayout selectedKey="datavalues">
      <h2>Account Settings</h2>
      <div style={{ marginBottom: 20, marginTop: 20 }}>
        <InputControl label="Username" size="large" value={userInfo?.username} disabled onChange={(e) => {setUserInfo({...userInfo, username: e.target.value})}}/>
        <InputControl label="Email" size="large" value={userInfo?.email} onChange={(e) => {setUserInfo({...userInfo, email: e.target.value})}}/>
        <InputControl label="Firstname" size="large" value={userInfo?.firstName} onChange={(e) => {setUserInfo({...userInfo, firstName: e.target.value})}}/>
        <InputControl label="Lastname" size="large" value={userInfo?.lastName} onChange={(e) => {setUserInfo({...userInfo, lastName: e.target.value})}}/>
        <Button size="large" type="primary" onClick={handleProfileUpdate} loading={loading} disabled={loading}>Save Changes</Button>
      </div>
      
    <div>
      <InputControl label="Current Password" size="large" value={formPassword?.oldPassword} onChange={(e) => setFormPassword({ ...formPassword, oldPassword: e.target.value })}  />
      <InputControl label="Password" size="large" value={formPassword?.newPassword} onChange={(e) => setFormPassword({ ...formPassword, newPassword: e.target.value })}  />
      <InputControl label="Confirm Password" size="large" value={formPassword?.confirmPassword} onChange={(e) => setFormPassword({ ...formPassword, confirmPassword: e.target.value })} />
      <Button size="large" type="primary" onClick={changePassword} loading={loading} disabled={loading} style={{ marginBottom: 20 }}>Change Password</Button>
      {error && <Alert message={error} type="error" showIcon />}
      {message && <Alert message={message} type="success" showIcon />}
    </div>

    </MetadataLayout>
    </Container>
    </>
  );
};

export default DatavaluesPage;