import { lazy, Suspense, type ComponentType } from 'react';
import { Outlet, Route, Routes } from 'react-router-dom';
import { ProgressSpinner } from 'primereact/progressspinner';
import Layout from './layout/layout';

const modules = import.meta.glob<{ default: ComponentType<{ children?: React.ReactNode }> }>('./pages/**/page.tsx');
const pages = Object.entries(modules).map(([file, load]) => ({
    file,
    path: file.replace(/^\.\/pages\/\((?:main|full-page)\)/, '').replace(/\/page\.tsx$/, '') || '/',
    Component: lazy(load)
}));
const MenuPage = pages.find(page => page.path === '/uikit/menu')!.Component;
const NotFound = pages.find(page => page.path === '/pages/notfound')!.Component;

export default function App() {
    return (
        <Suspense fallback={<div className="flex align-items-center justify-content-center min-h-screen"><ProgressSpinner /></div>}>
            <Routes>
                <Route element={<Layout><Outlet /></Layout>}>
                    {pages.filter(page => page.file.includes('(main)') && !page.path.startsWith('/uikit/menu')).map(({ path, Component }) => (
                        <Route key={path} path={path} element={<Component />} />
                    ))}
                    <Route path="/uikit/menu" element={<MenuPage><Outlet /></MenuPage>}>
                        {pages.filter(page => page.path.startsWith('/uikit/menu/')).map(({ path, Component }) => (
                            <Route key={path} path={path.split('/').pop()} element={<Component />} />
                        ))}
                    </Route>
                </Route>
                {pages.filter(page => page.file.includes('(full-page)')).map(({ path, Component }) => (
                    <Route key={path} path={path} element={<Component />} />
                ))}
                <Route path="*" element={<NotFound />} />
            </Routes>
        </Suspense>
    );
}
