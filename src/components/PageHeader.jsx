const PageHeader = ({ title, subtitle }) => {
    return (
        <section className="panel">
            <h1 className="panel__title">{title}</h1>
            <p className="panel__subtitle">{subtitle}</p>
        </section>
    );
}

export default PageHeader;