type FooterProps = {
  clearCompleted: () => void;
  leftTasks: number;
};

const Footer = ({
  clearCompleted,
  leftTasks,
}: FooterProps): React.JSX.Element => {
  return (
    <div className="footer">
      <p className="left-count">Осталось задач: {leftTasks}</p>
      <button className="btn btn-clear" onClick={clearCompleted}>
        Очистить выполненные
      </button>
    </div>
  );
};

export default Footer;
