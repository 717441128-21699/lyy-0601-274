export default defineAppConfig({
  pages: [
    'pages/houses/index',
    'pages/customers/index',
    'pages/schedule/index',
    'pages/deals/index',
    'pages/ranking/index',
    'pages/houseDetail/index',
    'pages/customerDetail/index',
    'pages/scheduleDetail/index',
    'pages/dealDetail/index'
  ],
  window: {
    backgroundTextStyle: 'light',
    navigationBarBackgroundColor: '#FFFFFF',
    navigationBarTitleText: '高校租房管家',
    navigationBarTextStyle: 'black',
    backgroundColor: '#F5F7FA'
  },
  tabBar: {
    color: '#86909C',
    selectedColor: '#FF7D4D',
    backgroundColor: '#FFFFFF',
    borderStyle: 'white',
    list: [
      {
        pagePath: 'pages/houses/index',
        text: '房源'
      },
      {
        pagePath: 'pages/customers/index',
        text: '客户'
      },
      {
        pagePath: 'pages/schedule/index',
        text: '带看'
      },
      {
        pagePath: 'pages/deals/index',
        text: '成交'
      },
      {
        pagePath: 'pages/ranking/index',
        text: '排行'
      }
    ]
  }
})
