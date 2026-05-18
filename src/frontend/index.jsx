import React, { useCallback, useEffect, useMemo, useState } from 'react';
import ForgeReconciler, {
  DynamicTable,
  Heading,
  SectionMessage,
  Spinner,
  Stack,
  Text,
} from '@forge/react';
import { invoke } from '@forge/bridge';

const tableHead = {
  cells: [
    { key: 'key', content: 'Issue' },
    { key: 'summary', content: 'Summary' },
    { key: 'status', content: 'Status' },
    { key: 'assignee', content: 'Assignee' },
    { key: 'updated', content: 'Updated' },
  ],
};

const formatDate = (iso) => {
  if (!iso) return '—';
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleString('vi-VN');
};

const App = () => {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadReport = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await invoke('getStaleReport');
      setReport(data);
    } catch (e) {
      setError(e?.message ?? 'Không tải được report.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReport();
  }, [loadReport]);

  const rows = useMemo(() => {
    if (!report?.issues?.length) return [];
    return report.issues.map((issue) => ({
      key: issue.key,
      cells: [
        { key: 'key', content: issue.key },
        { key: 'summary', content: issue.summary },
        { key: 'status', content: issue.status },
        { key: 'assignee', content: issue.assignee },
        { key: 'updated', content: formatDate(issue.updated) },
      ],
    }));
  }, [report]);

  if (loading) {
    return (
      <Stack space="space.200">
        <Spinner />
        <Text>Đang tải Stale Report…</Text>
      </Stack>
    );
  }

  if (error) {
    return <SectionMessage appearance="error">{error}</SectionMessage>;
  }

  if (!report || !report.jql) {
    return (
      <SectionMessage appearance="information">
        Chưa có report. Chạy{' '}
        <Text as="strong">forge webtrigger</Text> → chọn{' '}
        <Text as="strong">test-report</Text>, hoặc đợi scheduled trigger (interval:
        day), rồi tải lại trang.
      </SectionMessage>
    );
  }

  return (
    <Stack space="space.300">
      <Heading size="large">Stale Report</Heading>
      <Text>
        JQL: <Text as="strong">{report.jql}</Text>
      </Text>
      <Text>
        Tạo lúc: {formatDate(report.generatedAt)} — Tổng:{' '}
        <Text as="strong">{report.total}</Text> issue(s)
      </Text>
      {rows.length === 0 ? (
        <SectionMessage appearance="success">
          Không có issue khớp JQL. Issue In Progress như SCRUM-39… vừa được cập
          nhật hôm nay nên không tính là stale — điều kiện{' '}
          <Text as="strong">updated &lt;= -5d</Text> nghĩa là không ai sửa issue
          đó trong 5 ngày trở lên.
        </SectionMessage>
      ) : (
        <DynamicTable head={tableHead} rows={rows} />
      )}
    </Stack>
  );
};

ForgeReconciler.render(<App />);
