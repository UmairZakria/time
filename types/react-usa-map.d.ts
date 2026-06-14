declare module "react-usa-map" {
  import * as React from "react";

  export interface USAMapProps {
    onClick?: (event: React.MouseEvent<SVGPathElement>) => void;
    width?: number;
    height?: number;
    defaultColor?: string;
    title?: string;
    customize?: {
      [stateAbbreviation: string]: {
        fill?: string;
        onClick?: (event: React.MouseEvent<SVGPathElement>) => void;
      };
    };
  }

  export default class USAMap extends React.Component<USAMapProps> {}
}
