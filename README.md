# 渐进式延迟退休年龄计算器

依据《国务院关于渐进式延迟法定退休年龄的办法》及附件对照表，输入职工类别与出生年月，返回改革后的法定退休年月和延迟月数。

计算在浏览器本地完成，不会上传或保存职工类别和出生年月。

## 在线访问

- GitHub Pages：<https://annagong02.github.io/retirement-age-calculator/>
- CloudBase 备用网址：<https://enterprise-compliance-as-dbb776f-1321838969.tcloudbaseapp.com/retirement-age-calculator/>

推送到 `main` 分支后，GitHub Actions 会自动测试、构建并更新 GitHub Pages，一般几分钟内生效，网址保持不变。

## 本地开发

```bash
npm install
npm test
npm run dev
```

## CloudBase 资源

- 环境：`enterprise-compliance-as-dbb776f`（`ap-shanghai`）
- HTTP Function：`retirement-age-api`
- API：`https://enterprise-compliance-as-dbb776f.service.tcloudbase.com/api/retirement-age`
- 静态托管路径：`/retirement-age-calculator/`
- GitHub Pages 版本不调用计算接口；CloudBase 版本仍保留现有资源。

## 上海医疗期自动计算器

- 本地文件：`public/medical-period/index.html`
- CloudBase 静态托管路径：`/medical-period/index.html`
- GitHub Pages：<https://annagong02.github.io/retirement-age-calculator/medical-period/>
- CloudBase 备用网址：<https://enterprise-compliance-as-dbb776f-1321838969.tcloudbaseapp.com/medical-period/>
- 该工具为纯静态单页，所有计算均在浏览器本地完成，不使用数据库、登录或后端服务。

## 政策来源

- [全国人大常委会关于实施渐进式延迟法定退休年龄的决定及国务院办法](https://www.beijing.gov.cn/zhengce/zhengcefagui/qtwj/202501/t20250102_3979012.html)

本工具仅供政策信息查询，不作为办理退休手续的依据，具体以人力资源社会保障部门认定为准。
