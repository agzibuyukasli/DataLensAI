
import React, { useContext } from 'react';
import { LayoutContext } from './context/layoutcontext';

const AppFooter = () => {
    const { layoutConfig } = useContext(LayoutContext);

    return (
        <div className="layout-footer">
            <img src={`/branding/datalens-logo-${layoutConfig.colorScheme !== 'light' ? 'dark' : 'light'}.svg`} alt="" aria-hidden="true" height="20" className="mr-2" />
            <span className="font-medium">DataLens AI</span>
            <span className="ml-2">by</span>
            <span className="font-medium ml-2">PrimeReact</span>
        </div>
    );
};

export default AppFooter;
