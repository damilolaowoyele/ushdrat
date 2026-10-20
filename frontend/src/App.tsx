import React, { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import AppLayout from './components/AppLayout';
import { Styles } from "./styles/styles";
import DatasetFromDhis from './pages/datasets/DatasetFromDhis';
import SchedulerPage from './pages/SchedulerPage';

const Dataset = lazy(() => import('./pages/Dataset'));
const NewDataset = lazy(() => import('./pages/datasets/NewDataset'));
const EditDataset = lazy(() => import('./pages/datasets/EditDataset'));
const MyDatasets = lazy(() => import('./pages/datasets/MyDatasets'));
const Login = lazy(() => import('./pages/auth/Login'));
const Signup = lazy(() => import('./pages/auth/SignUp'));
const ForgotPassword = lazy(() => import('./pages/auth/ForgotPassword'));
const Visualize = lazy(() => import('./pages/visualizations/Visualize'));
const MyCharts = lazy(() => import('./pages/visualizations/MyCharts'));
const Chart = lazy(() => import('./pages/Chart'));
const ChartEdit = lazy(() => import('./pages/visualizations/ChartEdit'));
const Dashboard = lazy(() => import('./pages/visualizations/DashboardPage'));
const Dashboards = lazy(() => import('./pages/visualizations/Dashboards'));
const Workspace = lazy(() => import('./pages/Workspace'));
const Profile = lazy(() => import('./pages/account/Profile'));
const UserTokens = lazy(() => import('./pages/account/UserTokens'));
const Teams = lazy(() => import('./pages/account/Teams'));
const Team = lazy(() => import('./pages/account/Team'));
const TestChart = lazy(() => import('./pages/TestChart'));
const NotFoundPage = lazy(() => import('./pages/404'));
const Dataelements = lazy(() => import('./pages/metadata/Dataelements'));
const Datavalues = lazy(() => import('./pages/metadata/Datavalues'));
const Organizations = lazy(() => import('./pages/metadata/OrganisationUnit'));
const Mappings = lazy(() => import('./pages/metadata/Mappings'));
const DatasourceFromFile = lazy(() => import('./pages/metadata/NewFileDatasource'));
const IndicatorBuilder = lazy(() => import('./pages/metadata/IndicatorBuilder'));
const DataviewPage = lazy(() => import('./pages/datasets/Dataview'));
const Users = lazy(() => import("./pages/account/Users"));



const App: React.FC = () => {
  return (
    <Suspense fallback={null}>
    <Styles />
      <Routes>
        
        <Route path="/" element={<AppLayout />}>
          <Route index element={<Workspace />} />
          <Route path="datasets/:id" element={<Dataset />} />
          <Route path="new-dataset" element={<NewDataset />} />
          <Route path="edit-dataset/:id" element={<EditDataset />} />
          <Route path="my-datasets" element={<MyDatasets />} />
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Signup />} />
          <Route path="forgot-password" element={<ForgotPassword />} />
          <Route path="visualize/:id" element={<Visualize />} />
          <Route path="visualize/:id/edit" element={<Visualize />} />
          <Route path="my-charts" element={<MyCharts />} />
          <Route path="chart/:id" element={<Chart />} />
          <Route path="edit-chart/:id" element={<ChartEdit />} />
          <Route path="dashboards" element={<Dashboards />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="dashboard/:id" element={<Dashboard />} />
          <Route path="dashboard/new" element={<Dashboard />} />
          <Route path="workspace" element={<Workspace />} />
         
          <Route path="profile" element={<Profile />} />
          <Route path="account" element={<Profile />} />
          <Route path="user-tokens" element={<UserTokens />} />
          <Route path="teams" element={<Teams />} />
          <Route path="teams/:id" element={<Team />} />
          <Route path="test-chart" element={<TestChart />} />
          <Route path="dataset-from-dhis" element={<DatasetFromDhis />} />
          <Route path="data-view" element={<DataviewPage />} />

          <Route path="/metadata/dataelements" element={<Dataelements />} />
          <Route path="/metadata/datavalues" element={<Datavalues />} />
          <Route path="/metadata/organisationunits" element={<Organizations />} />
          <Route path="/metadata/mappings" element={<Mappings />} />
          <Route path="/metadata/datasource-from-file" element={<DatasourceFromFile />} />
           <Route path="/metadata/indicators" element={<IndicatorBuilder />} />
          <Route path="/scheduler" element={<SchedulerPage />} />

          <Route path="admin/users" element={<Users />} />

          <Route path='*' element={<NotFoundPage />} />

        </Route>
      </Routes>
    </Suspense>
  );
};

export default App;