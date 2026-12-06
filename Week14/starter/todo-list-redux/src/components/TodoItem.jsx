import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  removeTodo,
  editTodo,
  toggleTodo,
  selectIsTodoSaving,
} from "../features/todosSlice";
import TodoEdit from "./TodoEdit";

const TodoItem = (props) => {
  const { todo } = props;
  const dispatch = useDispatch();

  const isSaving = useSelector((state) => selectIsTodoSaving(state, todo.id));
  // Local state, and still correct. Redux is for things other components
  // need. Nobody else cares whether this row is being edited.
  const [showEdit, setShowEdit] = useState(false);

  const handleDelete = async () => {
    dispatch(removeTodo(todo.id));
  };

  const handleEditClick = () => {
    setShowEdit(!showEdit);
  };

  const handleSubmit = async (id, newTitle) => {
    //one argument only. everything the thunk needs goes in one value
    dispatch(editTodo({ ...todo, title: newTitle }));
    setShowEdit(false);
  };

  const handleToggle = () => {
    dispatch(toggleTodo(todo));
  };

  if (showEdit) {
    return <TodoEdit todo={todo} onSubmit={handleSubmit} />;
  }

  return (
    <div className="flex items-center justify-between border-b border-gray-200 py-3">
      {/* <span>{todo.title}</span> */}
      <label className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={Boolean(todo.done)}
          disabled={isSaving}
          onChange={handleToggle}
          aria-label={`Mark ${todo.title} as ${todo.done ? "not done" : "done"}`}
        />
        <span className={todo.done ? "line-through text-gray-500" : ""}>
          {todo.title}
        </span>
      </label>
      <div className="flex gap-3 text-sm">
        <button onClick={handleEditClick} className="text-blue-700">
          edit
        </button>
        <button onClick={handleDelete} className="text-red-600">
          delete
        </button>
      </div>
    </div>
  );
};

export default TodoItem;
