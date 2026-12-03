import React from 'react';
import Content from '@theme-original/DocItem/Content';
import {useDoc} from '@docusaurus/plugin-content-docs/client';
import VersionLabel from '@site/src/components/VersionLabel';

// Adds the page's version label (from its front matter) above the content.
export default function ContentWrapper(props) {
  const {frontMatter} = useDoc();
  return (
    <>
      <VersionLabel frontMatter={frontMatter} />
      <Content {...props} />
    </>
  );
}
