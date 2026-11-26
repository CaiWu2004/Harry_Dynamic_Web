import { useSelector } from "react-redux";
import TodoItem from "./TodoItem";
// import useTodosContext from '../hooks/use-todos-context'
import { selectTodoIds } from "../features/todoSlice";

const TodoList = () => {
  // no props at all. TodoList was passing onDelete and onEdit straight
  // through without ever using them -- that is what prop drilling looks like,
  // and it is gone now.
  // const { todos } = useTodosContext();

  const todoIds = useSelector(selectTodoIds);

  const renderedTodos = todoIds.map((id) => {
    return <TodoItem key={id} id={id} />;
  });

  return <div>{renderedTodos}</div>;
};

export default TodoList;
