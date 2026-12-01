export default function Documentation() {
    return (
        <div className="grid">
            <div className="col-12">
                <div className="card">
                    <h4>Sakai React — Vite adaptation</h4>
                    <p>The official Sakai dashboard, menus, layouts and demo pages are retained. This local adaptation uses React Router and Vite in place of the original Next.js application shell.</p>
                    <h5>Development</h5>
                    <pre className="app-code"><code>npm run dev</code></pre>
                    <h5>Production build</h5>
                    <pre className="app-code"><code>npm run build</code></pre>
                    <p>Themes use the installed PrimeReact 10.9.9 resources. Use the configuration sidebar to change theme, layout mode, ripple and scale.</p>
                    <p>The DataLens AI home page provides five feature links, the existing API health card and a three-step workflow. It displays no demo sales data, invented KPIs or saved analysis history. Veri Setleri / CSV Yükle saves file metadata. Analizler contains quality, statistics, univariate Median + MAD and multivariate ML.NET Randomized PCA analyses. These analyses read newly selected CSV files without saving their content or results. Authentication, CRUD and UI Kit screens remain Sakai demos.</p>
                    <a href="https://github.com/primefaces/sakai-react" target="_blank" rel="noreferrer">Official Sakai source and MIT license</a>
                </div>
            </div>
        </div>
    );
}
