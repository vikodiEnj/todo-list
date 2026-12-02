type FooterProps = {
  leftTasks: number;
};

const Footer = ({ leftTasks }: FooterProps): React.JSX.Element => {
  return (
    <div className="footer">
      <p className="left-count">Осталось задач: {leftTasks}</p>
    </div>
  );
};

export default Footer;
