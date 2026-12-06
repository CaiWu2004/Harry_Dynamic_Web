/* The starter's placeholder, so the project runs the moment you copy it.
   Step 2 replaces this. */
import Button from "./components/Button";

const App = () => {
  return (
    <div className="mx-auto max-w-xl p-8">
      <h1 className="text-3xl">Button, in TypeScript</h1>
      <Button rounded>Click Me!</Button>
      <Button outline>Outline</Button>
      <Button disabled>Disabled</Button>
      <Button variant="secondary">Secondary</Button>
      <Button variant="success">Success</Button>
      <Button variant="warning">Warning</Button>
      <Button variant="danger">Danger</Button>
      <Button variant="warning" outline>
        Outlined warning
      </Button>
      <Button rounded onClick={() => console.log("Primary clicked")}>
        Click Me!
      </Button>
      <Button disabled onClick={() => console.log("Disabled clicked")}>
        Disabled!
      </Button>
    </div>
  );
};

export default App;
