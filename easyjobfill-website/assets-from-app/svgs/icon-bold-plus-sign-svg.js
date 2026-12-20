import * as React from 'react';
import Svg, { Path } from 'react-native-svg';

function SvgComponent(props) {
  return (
    <Svg
      viewBox="0 0 140 140"
      width={140}
      height={140}
      {...props}
    >
      <Path
        d="M8.5 22a1.5 1.5 0 001.5 1.5h4a1.5 1.5 0 001.5-1.5v-6.25a.25.25 0 01.25-.25H22a1.5 1.5 0 001.5-1.5v-4A1.5 1.5 0 0022 8.5h-6.25a.25.25 0 01-.25-.25V2A1.5 1.5 0 0014 .5h-4A1.5 1.5 0 008.5 2v6.25a.25.25 0 01-.25.25H2A1.5 1.5 0 00.5 10v4A1.5 1.5 0 002 15.5h6.25a.25.25 0 01.25.25z"
        fill="#fff"
        transform="scale(5.83333)"
      />
    </Svg>
  );
}

export default SvgComponent;
