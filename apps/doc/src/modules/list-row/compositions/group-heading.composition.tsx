import {
  ListRow,
  ListRowBody,
  ListRowChevron,
  ListRowGroup,
  ListRowGroupHeading,
  ListRowTitle,
  ListRowValue,
} from "@botiverse/raft-ui";

export function ListRowGroupHeadingComposition() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-6">
      <section aria-labelledby="list-row-runs-on">
        <ListRowGroupHeading id="list-row-runs-on">Runs on</ListRowGroupHeading>
        <ListRowGroup>
          <ListRow variant="plain" render={<a href="#group-headings" />}>
            <ListRowBody>
              <ListRowTitle>Computer</ListRowTitle>
            </ListRowBody>
            <ListRowValue>Martin&apos;s Mac</ListRowValue>
            <ListRowChevron />
          </ListRow>
          <ListRow variant="plain" render={<a href="#group-headings" />}>
            <ListRowBody>
              <ListRowTitle>Skills</ListRowTitle>
            </ListRowBody>
            <ListRowValue>2</ListRowValue>
            <ListRowChevron />
          </ListRow>
        </ListRowGroup>
      </section>
      <section aria-labelledby="list-row-about">
        <ListRowGroupHeading id="list-row-about">About</ListRowGroupHeading>
        <ListRowGroup>
          <ListRow variant="plain" interactive={false}>
            <ListRowBody>
              <ListRowTitle>Creator</ListRowTitle>
            </ListRowBody>
            <ListRowValue>Martin</ListRowValue>
          </ListRow>
          <ListRow variant="plain" interactive={false}>
            <ListRowBody>
              <ListRowTitle>Created</ListRowTitle>
            </ListRowBody>
            <ListRowValue>Dec 3, 2026</ListRowValue>
          </ListRow>
        </ListRowGroup>
      </section>
    </div>
  );
}
