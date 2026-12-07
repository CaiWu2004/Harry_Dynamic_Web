/* The starter's placeholder, so the project runs the moment you copy it.
   Step 2 replaces this. */
import Button from "./components/Button";
import Badge from "./components/Badge";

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
      {/* badge */}
      {/* src/App.tsx:27:14 - error TS2322: Type '"purple"' is not assignable to type 'BadgeVariant'.

27       <Badge variant="purple">New</Badge>
                ~~~~~~~

  src/components/Badge.tsx:10:3
    10   variant: BadgeVariant;
         ~~~~~~~
    The expected type comes from property 'variant' which is declared here on type 'IntrinsicAttributes & BadgeProps'

Found 1 error in src/App.tsx:27 */}
      {/* <Badge variant="purple">New</Badge> */}
      <Badge variant="info">New</Badge>
      {/* src/App.tsx:40:32 - error TS2322: Type '{ children: string; variant: "success"; siz: string; }' is not assignable to type 'IntrinsicAttributes & BadgeProps'.
  Property 'siz' does not exist on type 'IntrinsicAttributes & BadgeProps'. Did you mean 'size'?
40       <Badge variant="success" siz="sm">
                                  ~~~
Found 1 error in src/App.tsx:40 */}
      {/* <Badge variant="success" siz="sm"> */}
      <Badge variant="success" size="sm">
        Saved
      </Badge>
      <Badge variant="warning" size="lg">
        Review
      </Badge>
      <Badge variant="danger" className="ml-2">
        Error
      </Badge>
      {/* src/App.tsx:55:8 - error TS2741: Property 'children' is missing in type '{ variant: "info"; }' but required in type 'BadgeProps'.

55       <Badge variant="info" />
          ~~~~~
  src/components/Badge.tsx:9:3
    9   children: React.ReactNode;
        ~~~~~~~~
    'children' is declared here.
Found 1 error in src/App.tsx:55 */}
      {/* <Badge variant="info" /> */}

      {/* break test 4: */}
      {/* src/App.tsx:65:29 - error TS2322: Type 'string' is not assignable to type 'MouseEventHandler<HTMLSpanElement>'.
65       <Badge variant="info" onClick="not a function">
                               ~~~~~~~
  node_modules/@types/react/index.d.ts:2469:9
    2469         onClick?: MouseEventHandler<T> | undefined;
                 ~~~~~~~
    The expected type comes from property 'onClick' which is declared here on type 'IntrinsicAttributes & BadgeProps'
Found 1 error in src/App.tsx:65
 */}
      {/* <Badge variant="info" onClick="not a function">
        Handler test
      </Badge> */}
      <Badge variant="danger" icon="*" iconLabel="Favorite">
        Favorite
      </Badge>
      <Badge variant="info" icon="*" iconLabel="Information">
        Icon
      </Badge>
    </div>
  );
};

export default App;
