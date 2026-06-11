import { asyncHandler } from '../../utils/asyncHandler.js';
import { reportService } from './report.service.js';

export const reportController = {
  scorecard: asyncHandler(async (req, res) => {
    const buffer = await reportService.scorecard(req.params.matchId);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=scorecard-${req.params.matchId}.pdf`);
    res.send(buffer);
  }),
  tournament: asyncHandler(async (req, res) => {
    const buffer = await reportService.tournament(req.params.tournamentId);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=tournament-${req.params.tournamentId}.pdf`);
    res.send(buffer);
  }),
  points: asyncHandler(async (req, res) => {
    const buffer = await reportService.points(req.params.tournamentId);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=points-${req.params.tournamentId}.pdf`);
    res.send(buffer);
  }),
  statistics: asyncHandler(async (req, res) => {
    const buffer = await reportService.statistics(req.params.tournamentId);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=statistics-${req.params.tournamentId}.pdf`);
    res.send(buffer);
  })
};
