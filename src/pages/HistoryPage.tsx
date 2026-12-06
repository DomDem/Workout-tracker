import { List, ListItem, Navbar, Page } from 'framework7-react'

export default function HistoryPage() {
  return (
    <Page>
      <Navbar title="História" large transparent />
      <List strong inset dividers>
        <ListItem title="Zatiaľ žiadne tréningy" />
      </List>
    </Page>
  )
}
