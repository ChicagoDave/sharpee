/**
 * message-contract.ts: what the English package promises about each of its
 * messages (ADR-422 D11). One line for every message the package registers,
 * holding the variables the platform gives it.
 *
 * Each variable is marked. `required`: every text of the message, an author's
 * override included, must use it. `optional`: a text may leave it out. There is
 * no default. The kind stands in front (`text`, `list`, `number`…) when the
 * message's own text does not show it by the way it writes the variable, and
 * for a variable the text does not use.
 *
 * To add a message, add its line here. To add a variable the text does not
 * use, first read the code that gives it: it must be given on every path, or a
 * text that uses it prints nothing. Taking a variable out, or marking one
 * required, can stop a story compiling, so it is told in the release note.
 *
 * `repokit aliases` copies this table for the Chord compiler and
 * `repokit verify` fails when that copy is behind.
 *
 * Public interface: ENGLISH_MESSAGE_CONTRACT.
 * Owner context: @sharpee/lang-en-us.
 */
import type { MessageContractEntry } from '@sharpee/if-domain';

export const ENGLISH_MESSAGE_CONTRACT: Readonly<Record<string, MessageContractEntry>> = {
  // core.entity_not_found
  'core.entity_not_found': {},

  // core.entity_not_found_named
  'core.entity_not_found_named': { phrase: 'text optional' },

  // parser.error
  'parser.error.scopeViolation.carried': { entity: 'optional' },
  'parser.error.scopeViolation.touchable': { entity: 'optional' },
  'parser.error.scopeViolation.visible': { entity: 'optional' },
  'parser.error.unknownVerb': { verb: 'text optional' },
  'parser.error.missingObject': { verb: 'text optional' },
  'parser.error.missingObject.noVerb': {},
  'parser.error.missingIndirect': { verb: 'text optional' },
  'parser.error.missingIndirect.noVerb': {},

  // core.disambiguation_prompt
  'core.disambiguation_prompt': { options: 'list required' },

  // core.command_not_understood
  'core.command_not_understood': {},

  // core.command_failed
  'core.command_failed': {},

  // core.story_rule_failed
  'core.story_rule_failed': {},

  // scope.not_known
  'scope.not_known': {},

  // scope.not_visible
  'scope.not_visible': { item: 'optional' },

  // scope.not_reachable
  'scope.not_reachable': { item: 'optional' },

  // scope.not_carried
  'scope.not_carried': { item: 'optional' },

  // scope.out_of_scope
  'scope.out_of_scope': {},

  // if.room
  'if.room.description_body': { description: 'text required', detail: 'required', here: 'required' },

  // game.banner
  'game.banner.story_version': { version: 'text required' },
  'game.banner.story_version_built': { version: 'text required', buildDate: 'text optional' },
  'game.banner.author': { author: 'text required' },

  // if.implicit_take
  'if.implicit_take': { item: 'optional' },

  // if.platform
  'if.platform.prompt': {},
  'if.platform.prompt.ended': {},

  // if.action.taking
  'if.action.taking.no_target': {},
  'if.action.taking.cant_take_self': { item: 'noun optional' },
  'if.action.taking.already_have': { item: 'optional' },
  'if.action.taking.cant_take_room': { item: 'optional' },
  'if.action.taking.fixed_in_place': { item: 'optional' },
  'if.action.taking.attached': { item: 'optional', anchor: 'optional' },
  'if.action.taking.container_full': { item: 'noun optional' },
  'if.action.taking.too_heavy': { item: 'noun optional' },
  'if.action.taking.cannot_take': { item: 'optional' },
  'if.action.taking.taken': { item: 'noun optional' },
  'if.action.taking.retrieved': { item: 'optional' },
  'if.action.taking.nothing_to_take': {},
  'if.action.taking.taken_from': { item: 'optional', container: 'optional' },
  'if.action.taking.taken_multi': { item: 'noun optional' },

  // if.action.dropping
  'if.action.dropping.no_target': {},
  'if.action.dropping.not_held': { item: 'optional' },
  'if.action.dropping.lost_overboard': { item: 'optional' },
  'if.action.dropping.nothing_to_drop': {},
  'if.action.dropping.dropped': { item: 'noun optional' },
  'if.action.dropping.still_worn': { item: 'optional' },
  'if.action.dropping.dropped_in': { item: 'optional', container: 'optional' },
  'if.action.dropping.dropped_on': { item: 'optional', supporter: 'optional' },
  'if.action.dropping.dropped_multi': { item: 'noun optional' },
  'if.action.dropping.dropped_breaks': { item: 'optional' },
  'if.action.dropping.dropped_afloat': { item: 'optional' },

  // if.action.looking
  'if.action.looking.room_description': { name: 'text optional', description: 'text required' },
  'if.action.looking.in_container': { container: 'optional' },
  'if.action.looking.on_supporter': { supporter: 'optional' },
  'if.action.looking.examine_surroundings': { name: 'text optional', description: 'text required' },
  'if.action.looking.hidden_at': { position: 'text optional', spot: 'optional' },
  'if.action.looking.room_dark': {},
  'if.action.looking.contents_list': { items: 'list required' },
  'if.action.looking.nothing_special': {},
  'if.action.looking.container_contents': { container: 'optional', items: 'list required' },
  'if.action.looking.surface_contents': { surface: 'optional', items: 'list required' },
  'if.action.looking.sighting_close_by': { thing: 'required', direction: 'optional' },
  'if.action.looking.sighting_in_the_distance': { thing: 'required', direction: 'optional' },
  'if.action.looking.sighting_on_the_horizon': { thing: 'required', direction: 'optional' },
  'if.action.looking.sighting_here': { thing: 'required' },

  // if.action.inventory
  'if.action.inventory.inventory_empty': {},
  'if.action.inventory.nothing_at_all': {},
  'if.action.inventory.hands_empty': {},
  'if.action.inventory.pockets_empty': {},
  'if.action.inventory.carrying': { holdingCount: 'number optional' },
  'if.action.inventory.wearing': { wearingCount: 'number optional' },
  'if.action.inventory.carrying_and_wearing': { holdingCount: 'number optional', wearingCount: 'number optional' },
  'if.action.inventory.holding_list': { items: 'list required' },
  'if.action.inventory.worn_list': { items: 'list required' },

  // if.action.examining
  'if.action.examining.no_target': {},
  'if.action.examining.examined': { description: 'text required', detail: 'required' },
  'if.action.examining.examined_self': { description: 'text required', detail: 'required' },
  'if.action.examining.examined_container': { description: 'text required', detail: 'required' },
  'if.action.examining.examined_supporter': { description: 'text required', detail: 'required' },
  'if.action.examining.examined_readable': { description: 'text required', detail: 'required' },
  'if.action.examining.examined_switchable': { description: 'text required', detail: 'required' },
  'if.action.examining.examined_wearable': { description: 'text required', detail: 'required' },
  'if.action.examining.examined_door': { description: 'text required', detail: 'required' },
  'if.action.examining.examined_wall': { description: 'text required', detail: 'required' },
  'if.action.examining.nothing_special': { item: 'optional' },
  'if.action.examining.default_description': { item: 'optional', detail: 'required' },
  'if.action.examining.default_description_self': {},
  'if.action.examining.container_contents': { container: 'optional', items: 'list required' },
  'if.action.examining.surface_contents': { surface: 'optional', items: 'list required' },
  'if.action.examining.seen_from_afar': { description: 'text required' },

  // if.action.going
  'if.action.going.no_exit': {},
  'if.action.going.no_exit_that_way': {},
  'if.action.going.door_closed': { door: 'optional' },
  'if.action.going.door_locked': { door: 'optional' },
  'if.action.going.too_dark': {},
  'if.action.going.no_direction': {},
  'if.action.going.not_in_room': {},
  'if.action.going.vehicle_ride': {},
  'if.action.going.vehicle_cannot_walk': { vehicle: 'optional' },
  'if.action.going.vehicle_cannot_go': { vehicle: 'optional' },
  'if.action.going.vehicle_under_way': { vehicle: 'optional' },
  'if.action.going.vehicle_arrived': { vehicle: 'optional', stop: 'optional' },
  'if.action.going.vehicle_stopped': { vehicle: 'optional' },
  'if.action.going.vehicle_departed': { vehicle: 'optional' },
  'if.action.going.vehicle_at_end': { vehicle: 'optional' },
  'if.action.going.expanse_edge': {},
  'if.action.going.vehicle_alongside': { vehicle: 'optional', thing: 'required' },
  'if.action.going.thing_drifted': { thing: 'required' },
  'if.action.going.thing_washed_up': { thing: 'required' },
  'if.action.going.vehicle_in_irons': { vehicle: 'optional' },
  'if.action.going.sailing_edge': {},
  'if.action.going.no_exits': {},
  'if.action.going.movement_blocked': { message: 'text required' },
  'if.action.going.destination_not_found': {},
  'if.action.going.departs': { direction: 'optional' },
  'if.action.going.arrives': { direction: 'optional' },
  'if.action.going.cant_go': {},
  'if.action.going.stays_by_vehicle': {},

  // if.action.opening
  'if.action.opening.no_target': {},
  'if.action.opening.not_openable': { item: 'optional' },
  'if.action.opening.already_open': { item: 'optional' },
  'if.action.opening.locked': { item: 'optional' },
  'if.action.opening.opened': { item: 'optional' },
  'if.action.opening.its_empty': { container: 'optional' },
  'if.action.opening.no_tool': { item: 'optional' },
  'if.action.opening.needs_tool': { tool: 'required', item: 'optional' },
  'if.action.opening.tool_not_held': { tool: 'optional', item: 'noun optional' },
  'if.action.opening.wrong_tool': { tool: 'optional', item: 'optional' },

  // if.action.closing
  'if.action.closing.no_target': {},
  'if.action.closing.not_closable': { item: 'optional' },
  'if.action.closing.already_closed': { item: 'optional' },
  'if.action.closing.closed': { item: 'optional' },
  'if.action.closing.prevents_closing': { item: 'optional', obstacle: 'noun required' },

  // if.action.putting
  'if.action.putting.no_target': {},
  'if.action.putting.no_destination': { item: 'optional' },
  'if.action.putting.not_container': { destination: 'optional', item: 'noun optional' },
  'if.action.putting.not_surface': { destination: 'optional', item: 'noun optional' },
  'if.action.putting.container_closed': { container: 'optional', item: 'noun optional' },
  'if.action.putting.already_there': { item: 'optional', relation: 'text optional', destination: 'optional' },
  'if.action.putting.put_in': { item: 'optional', container: 'optional' },
  'if.action.putting.put_on': { item: 'optional', surface: 'optional' },
  'if.action.putting.cant_put_in_itself': { item: 'optional' },
  'if.action.putting.cant_put_on_itself': { item: 'optional', destination: 'noun optional' },
  'if.action.putting.no_room': { container: 'optional', item: 'noun optional' },
  'if.action.putting.no_space': { surface: 'optional', destination: 'noun optional', item: 'noun optional' },

  // if.action.inserting
  'if.action.inserting.no_target': {},
  'if.action.inserting.no_destination': { item: 'optional' },
  'if.action.inserting.not_container': { destination: 'optional' },
  'if.action.inserting.already_there': { item: 'optional', destination: 'optional' },
  'if.action.inserting.inserted': { item: 'optional', container: 'optional' },
  'if.action.inserting.container_closed': { container: 'optional' },
  'if.action.inserting.no_room': { container: 'optional' },

  // if.action.removing
  'if.action.removing.no_target': {},
  'if.action.removing.no_source': { item: 'optional' },
  'if.action.removing.not_in_container': { item: 'optional', container: 'optional', source: 'noun optional' },
  'if.action.removing.not_on_surface': { item: 'optional', surface: 'optional', source: 'noun optional' },
  'if.action.removing.container_closed': { container: 'optional', source: 'noun optional' },
  'if.action.removing.removed_from': { item: 'optional', container: 'optional' },
  'if.action.removing.removed_from_surface': { item: 'optional', surface: 'optional' },
  'if.action.removing.already_have': { item: 'optional', source: 'noun optional' },
  'if.action.removing.attached': { item: 'optional', anchor: 'optional' },

  // if.action.wearing
  'if.action.wearing.no_target': {},
  'if.action.wearing.not_wearable': { item: 'optional' },
  'if.action.wearing.already_wearing': { item: 'optional' },
  'if.action.wearing.already_wearing_there': { item: 'optional', part: 'noun optional' },
  'if.action.wearing.worn_under': { item: 'optional' },
  'if.action.wearing.worn': { item: 'optional' },
  'if.action.wearing.cant_wear_that': { item: 'optional' },

  // if.action.taking_off
  'if.action.taking_off.no_target': {},
  'if.action.taking_off.not_wearing': { item: 'optional' },
  'if.action.taking_off.removed': { item: 'optional' },
  'if.action.taking_off.cant_remove': { item: 'optional' },
  'if.action.taking_off.prevents_removal': { blocking: 'required' },

  // if.action.locking
  'if.action.locking.no_target': {},
  'if.action.locking.not_lockable': { item: 'optional' },
  'if.action.locking.no_key': {},
  'if.action.locking.wrong_key': { key: 'optional', item: 'optional' },
  'if.action.locking.already_locked': { item: 'optional' },
  'if.action.locking.not_closed': { item: 'optional' },
  'if.action.locking.locked': { item: 'optional' },
  'if.action.locking.locked_with': { item: 'optional', key: 'optional' },
  'if.action.locking.key_not_held': { key: 'optional' },

  // if.action.unlocking
  'if.action.unlocking.no_target': {},
  'if.action.unlocking.not_lockable': { item: 'optional' },
  'if.action.unlocking.no_key': {},
  'if.action.unlocking.wrong_key': { key: 'optional', item: 'optional' },
  'if.action.unlocking.already_unlocked': { item: 'optional' },
  'if.action.unlocking.unlocked': { item: 'optional' },
  'if.action.unlocking.unlocked_with': { item: 'optional', key: 'optional' },
  'if.action.unlocking.unlocked_and_opened': { item: 'optional' },
  'if.action.unlocking.unlocked_with_and_opened': { item: 'optional', key: 'optional' },
  'if.action.unlocking.key_not_held': { key: 'optional' },

  // if.action.cutting
  'if.action.cutting.no_target': {},
  'if.action.cutting.not_cuttable': { item: 'optional' },
  'if.action.cutting.cant_cut': { item: 'optional' },
  'if.action.cutting.no_tool': { item: 'optional' },
  'if.action.cutting.needs_tool': { tool: 'required', item: 'optional' },
  'if.action.cutting.tool_not_held': { tool: 'optional', item: 'noun optional' },
  'if.action.cutting.wrong_tool': { tool: 'optional', item: 'optional' },
  'if.action.cutting.cut': { item: 'optional' },

  // if.action.digging
  'if.action.digging.no_target': {},
  'if.action.digging.not_diggable': { item: 'optional' },
  'if.action.digging.cant_dig': { item: 'optional' },
  'if.action.digging.no_tool': { item: 'optional' },
  'if.action.digging.needs_tool': { tool: 'required', item: 'optional' },
  'if.action.digging.tool_not_held': { tool: 'optional', item: 'noun optional' },
  'if.action.digging.wrong_tool': { tool: 'optional', item: 'optional' },
  'if.action.digging.dug': { item: 'optional' },

  // if.action.entering
  'if.action.entering.no_target': {},
  'if.action.entering.not_enterable': { place: 'optional' },
  'if.action.entering.already_inside': { place: 'optional' },
  'if.action.entering.container_closed': { container: 'optional', place: 'noun optional' },
  'if.action.entering.entered': { place: 'optional', vehicle: 'noun optional' },
  'if.action.entering.entered_on': { place: 'optional', vehicle: 'noun optional' },
  'if.action.entering.boarded': { vehicle: 'optional', place: 'noun optional' },
  'if.action.entering.vehicle_not_boardable': { vehicle: 'optional', place: 'noun optional' },

  // if.action.exiting
  'if.action.exiting.already_outside': {},
  'if.action.exiting.container_closed': { container: 'optional' },
  'if.action.exiting.exited': { place: 'optional' },
  'if.action.exiting.exited_from': { preposition: 'text optional', place: 'optional' },
  'if.action.exiting.nowhere_to_go': {},
  'if.action.exiting.not_in_that': { container: 'optional' },
  'if.action.exiting.not_on_that': { container: 'optional' },
  'if.action.exiting.vehicle_not_at_hatch': {},
  'if.action.exiting.outside_ambiguous': {},

  // if.action.climbing
  'if.action.climbing.no_target': {},
  'if.action.climbing.not_climbable': { object: 'optional', target: 'noun optional' },
  'if.action.climbing.climb_nowhere': { object: 'optional', target: 'noun optional' },
  'if.action.climbing.cant_go_that_way': { direction: 'optional' },
  'if.action.climbing.climbed_up': {},
  'if.action.climbing.climbed_down': {},
  'if.action.climbing.climbed_onto': { target: 'optional' },
  'if.action.climbing.already_there': { place: 'optional', target: 'noun optional' },

  // if.action.searching
  'if.action.searching.container_closed': { target: 'optional' },
  'if.action.searching.nothing_special': {},
  'if.action.searching.empty_container': { target: 'optional' },
  'if.action.searching.container_contents': { target: 'optional', items: 'list required' },
  'if.action.searching.supporter_contents': { target: 'optional', items: 'list required' },
  'if.action.searching.searched_location': {},
  'if.action.searching.searched_object': { target: 'optional' },
  'if.action.searching.found_concealed_in_container': { target: 'optional', items: 'list required' },
  'if.action.searching.found_concealed_on_supporter': { target: 'optional', items: 'list required' },
  'if.action.searching.found_concealed_here': { items: 'list required' },
  'if.action.searching.looked_through': { target: 'optional' },
  'if.action.searching.looked_through_nothing': { target: 'optional' },

  // if.action.listening
  'if.action.listening.silence': {},
  'if.action.listening.active_devices': { devices: 'list required' },
  'if.action.listening.sounds_nearby': { sources: 'list required' },
  'if.action.listening.no_sound': { target: 'optional' },
  'if.action.listening.device_running': { target: 'optional' },
  'if.action.listening.device_off': { target: 'optional' },
  'if.action.listening.container_sounds': { target: 'optional' },
  'if.action.listening.liquid_sounds': { target: 'optional' },
  'if.action.listening.sounds_from_target': { target: 'optional' },
  'if.action.listening.listened_to': { target: 'optional' },

  // if.action.smelling
  'if.action.smelling.too_far': { target: 'optional' },
  'if.action.smelling.no_scent': {},
  'if.action.smelling.food_nearby': {},
  'if.action.smelling.smoke_detected': {},
  'if.action.smelling.scents_nearby': { sources: 'list required' },
  'if.action.smelling.no_particular_scent': { target: 'optional' },
  'if.action.smelling.food_scent': { target: 'optional' },
  'if.action.smelling.drink_scent': { target: 'optional' },
  'if.action.smelling.burning_scent': { target: 'optional' },
  'if.action.smelling.container_food_scent': { target: 'optional' },
  'if.action.smelling.declared_scent': { target: 'optional' },

  // if.action.touching
  'if.action.touching.no_target': {},
  'if.action.touching.feels_normal': { target: 'optional' },
  'if.action.touching.feels_warm': { target: 'optional' },
  'if.action.touching.feels_hot': { target: 'optional' },
  'if.action.touching.feels_soft': { target: 'optional' },
  'if.action.touching.feels_hard': { target: 'optional' },
  'if.action.touching.feels_smooth': { target: 'optional' },
  'if.action.touching.feels_wet': { target: 'optional' },
  'if.action.touching.device_vibrating': { target: 'optional' },
  'if.action.touching.immovable_object': { target: 'optional' },
  'if.action.touching.liquid_container': { target: 'optional' },
  'if.action.touching.touched': { target: 'optional' },
  'if.action.touching.touched_gently': { target: 'optional' },
  'if.action.touching.poked': { target: 'optional' },
  'if.action.touching.prodded': { target: 'optional' },
  'if.action.touching.patted': { target: 'optional' },
  'if.action.touching.stroked': { target: 'optional' },

  // if.action.reading
  'if.action.reading.what_to_read': {},
  'if.action.reading.not_readable': { item: 'optional' },
  'if.action.reading.cannot_read_now': { reason: 'text required', item: 'noun optional' },
  'if.action.reading.read_text': { item: 'optional', text: 'text required' },
  'if.action.reading.read_book': { item: 'optional', text: 'text required' },
  'if.action.reading.read_book_page': { item: 'optional', currentPage: 'number optional', totalPages: 'number optional', text: 'text required' },
  'if.action.reading.read_sign': { item: 'optional', text: 'text required' },
  'if.action.reading.read_inscription': { item: 'optional', text: 'text required' },

  // if.action.switching_on
  'if.action.switching_on.no_target': {},
  'if.action.switching_on.not_switchable': { target: 'optional' },
  'if.action.switching_on.already_on': { target: 'optional' },
  'if.action.switching_on.no_power': { target: 'optional' },
  'if.action.switching_on.light_on': { target: 'optional' },
  'if.action.switching_on.device_humming': { target: 'optional' },
  'if.action.switching_on.temporary_activation': { target: 'optional' },
  'if.action.switching_on.with_sound': { target: 'optional', sound: 'text optional' },
  'if.action.switching_on.door_opens': { target: 'optional' },
  'if.action.switching_on.illuminates_darkness': { target: 'optional' },

  // if.action.switching_off
  'if.action.switching_off.no_target': {},
  'if.action.switching_off.not_switchable': { target: 'optional' },
  'if.action.switching_off.already_off': { target: 'optional' },
  'if.action.switching_off.light_off': { target: 'optional' },
  'if.action.switching_off.light_off_still_lit': { target: 'optional' },
  'if.action.switching_off.device_stops': { target: 'optional' },
  'if.action.switching_off.silence_falls': { target: 'optional' },
  'if.action.switching_off.with_sound': { target: 'optional', sound: 'text optional' },
  'if.action.switching_off.door_closes': { target: 'optional' },
  'if.action.switching_off.was_temporary': { target: 'optional', remainingTime: 'number optional' },

  // if.action.pushing
  'if.action.pushing.no_target': {},
  'if.action.pushing.wearing_it': { target: 'optional' },
  'if.action.pushing.carrying_it': { target: 'optional' },
  'if.action.pushing.cannot_push_that_way': { target: 'optional' },
  'if.action.pushing.button_pushed': { target: 'optional' },
  'if.action.pushing.button_clicks': { target: 'optional' },
  'if.action.pushing.switch_toggled': { target: 'optional', newState: 'text optional' },
  'if.action.pushing.pushed_direction': { target: 'optional', direction: 'optional' },
  'if.action.pushing.pushing_does_nothing': { target: 'optional' },
  'if.action.pushing.fixed_in_place': { target: 'optional' },

  // if.action.pulling
  'if.action.pulling.no_target': {},
  'if.action.pulling.cant_pull_that': { target: 'optional' },
  'if.action.pulling.worn': { target: 'optional' },
  'if.action.pulling.wont_budge': { target: 'optional' },
  'if.action.pulling.pulled': { target: 'optional' },
  'if.action.pulling.detached': { target: 'optional', anchor: 'optional' },

  // if.action.turning
  'if.action.turning.no_target': {},
  'if.action.turning.cant_turn_that': { target: 'optional' },
  'if.action.turning.turned': { target: 'optional' },

  // if.action.lowering
  'if.action.lowering.no_target': {},
  'if.action.lowering.cant_lower_that': { target: 'optional' },
  'if.action.lowering.already_down': {},
  'if.action.lowering.lowered': { target: 'optional' },

  // if.action.raising
  'if.action.raising.no_target': {},
  'if.action.raising.cant_raise_that': { target: 'optional' },
  'if.action.raising.already_up': {},
  'if.action.raising.raised': { target: 'optional' },

  // if.action.giving
  'if.action.giving.no_item': {},
  'if.action.giving.no_recipient': { item: 'noun optional' },
  'if.action.giving.not_actor': { item: 'noun optional', recipient: 'noun optional' },
  'if.action.giving.self': { item: 'optional', recipient: 'noun optional' },
  'if.action.giving.inventory_full': { recipient: 'optional', item: 'noun optional' },
  'if.action.giving.too_heavy': { recipient: 'optional', item: 'noun optional' },
  'if.action.giving.not_interested': { recipient: 'optional', item: 'optional' },
  'if.action.giving.given': { item: 'optional', recipient: 'optional' },
  'if.action.giving.gratefully_accepts': { recipient: 'optional', item: 'optional' },
  'if.action.giving.reluctantly_accepts': { recipient: 'optional', item: 'optional' },

  // if.action.showing
  'if.action.showing.no_item': {},
  'if.action.showing.no_viewer': { item: 'noun optional' },
  'if.action.showing.viewer_too_far': { viewer: 'optional', item: 'noun optional' },
  'if.action.showing.not_actor': { item: 'noun optional', viewer: 'noun optional' },
  'if.action.showing.self': { item: 'optional', viewer: 'noun optional' },
  'if.action.showing.shown': { item: 'optional', viewer: 'optional' },
  'if.action.showing.viewer_examines': { viewer: 'optional', item: 'optional' },
  'if.action.showing.viewer_nods': { viewer: 'optional', item: 'noun optional' },
  'if.action.showing.viewer_impressed': { viewer: 'optional', item: 'noun optional' },
  'if.action.showing.viewer_unimpressed': { viewer: 'optional', item: 'noun optional' },
  'if.action.showing.viewer_recognizes': { viewer: 'optional', item: 'optional' },
  'if.action.showing.wearing_shown': { viewer: 'optional', item: 'optional' },

  // if.action.talking
  'if.action.talking.no_target': {},
  'if.action.talking.not_visible': { target: 'optional' },
  'if.action.talking.too_far': { target: 'optional' },
  'if.action.talking.not_actor': { target: 'noun optional' },
  'if.action.talking.self': { target: 'noun optional' },
  'if.action.talking.not_available': { target: 'optional' },
  'if.action.talking.talked': { target: 'optional' },
  'if.action.talking.no_response': { target: 'optional' },
  'if.action.talking.first_meeting': { target: 'optional' },
  'if.action.talking.formal_greeting': { target: 'optional' },
  'if.action.talking.casual_greeting': { target: 'optional' },
  'if.action.talking.greets_again': { target: 'optional' },
  'if.action.talking.remembers_you': { target: 'optional' },
  'if.action.talking.friendly_greeting': { target: 'optional' },
  'if.action.talking.has_topics': { target: 'optional' },
  'if.action.talking.nothing_to_say': { target: 'optional' },

  // if.action.asking
  'if.action.asking.no_target': {},
  'if.action.asking.not_visible': { target: 'optional' },
  'if.action.asking.too_far': { target: 'optional' },
  'if.action.asking.not_actor': {},
  'if.action.asking.unknown_topic': { target: 'optional', topic: 'optional' },

  // if.action.telling
  'if.action.telling.no_target': {},
  'if.action.telling.not_visible': { target: 'optional' },
  'if.action.telling.too_far': { target: 'optional' },
  'if.action.telling.not_actor': {},
  'if.action.telling.not_interested': { target: 'optional' },

  // if.action.answering
  'if.action.answering.no_question': {},
  'if.action.answering.no_response': {},
  'if.action.answering.not_an_answer': { target: 'optional' },
  'if.action.answering.answered': { response: 'text required', target: 'noun optional' },

  // if.action.saying_goodbye
  'if.action.saying_goodbye.not_talking': {},
  'if.action.saying_goodbye.not_talking_to': { target: 'optional' },
  'if.action.saying_goodbye.said_goodbye': { target: 'optional' },

  // if.action.throwing
  'if.action.throwing.no_item': {},
  'if.action.throwing.target_not_here': { target: 'optional' },
  'if.action.throwing.no_exit': { direction: 'optional', item: 'noun optional' },
  'if.action.throwing.cant_throw_that_way': { item: 'optional' },
  'if.action.throwing.too_heavy': { item: 'optional', weight: 'number optional' },
  'if.action.throwing.self': { item: 'noun optional', target: 'noun optional' },
  'if.action.throwing.thrown': { item: 'optional' },
  'if.action.throwing.thrown_down': { item: 'optional' },
  'if.action.throwing.hits_target': { item: 'optional', target: 'optional' },
  'if.action.throwing.misses_target': { item: 'optional', target: 'optional' },
  'if.action.throwing.bounces_off': { item: 'optional', target: 'optional' },
  'if.action.throwing.lands_on': { item: 'optional', target: 'optional' },
  'if.action.throwing.lands_in': { item: 'optional', target: 'optional' },
  'if.action.throwing.thrown_direction': { item: 'optional', direction: 'optional' },
  'if.action.throwing.sails_through': { item: 'optional', direction: 'optional' },
  'if.action.throwing.breaks_on_impact': { item: 'optional' },
  'if.action.throwing.breaks_against': { item: 'optional', target: 'optional' },
  'if.action.throwing.fragile_breaks': { item: 'noun optional' },
  'if.action.throwing.target_ducks': { target: 'optional', item: 'noun optional' },
  'if.action.throwing.target_catches': { target: 'optional', item: 'optional' },
  'if.action.throwing.target_angry': { target: 'optional', item: 'optional' },
  'if.action.throwing.thrown_afloat': { item: 'optional' },
  'if.action.throwing.lost_overboard': { item: 'optional' },

  // if.action.eating
  'if.action.eating.no_item': {},
  'if.action.eating.not_edible': { item: 'noun optional' },
  'if.action.eating.is_drink': { item: 'optional' },
  'if.action.eating.already_consumed': { item: 'optional' },
  'if.action.eating.eaten': { item: 'optional' },
  'if.action.eating.eaten_all': { item: 'optional' },
  'if.action.eating.eaten_some': { item: 'optional' },
  'if.action.eating.delicious': { item: 'optional' },
  'if.action.eating.tasty': { item: 'optional' },
  'if.action.eating.bland': { item: 'optional' },
  'if.action.eating.awful': { item: 'optional' },
  'if.action.eating.filling': { item: 'optional' },
  'if.action.eating.still_hungry': { item: 'optional' },
  'if.action.eating.poisonous': { item: 'optional' },
  'if.action.eating.nibbled': { item: 'optional' },
  'if.action.eating.devoured': { item: 'optional' },
  'if.action.eating.munched': { item: 'optional' },

  // if.action.drinking
  'if.action.drinking.no_item': {},
  'if.action.drinking.not_drinkable': { item: 'noun optional' },
  'if.action.drinking.already_consumed': { item: 'noun optional' },
  'if.action.drinking.container_closed': { item: 'optional' },
  'if.action.drinking.drunk': { item: 'optional' },
  'if.action.drinking.drunk_all': { item: 'optional' },
  'if.action.drinking.drunk_some': { item: 'optional' },
  'if.action.drinking.drunk_from': { item: 'optional' },
  'if.action.drinking.refreshing': { item: 'optional' },
  'if.action.drinking.satisfying': { item: 'optional' },
  'if.action.drinking.bitter': { item: 'optional' },
  'if.action.drinking.sweet': { item: 'optional' },
  'if.action.drinking.strong': { item: 'optional' },
  'if.action.drinking.thirst_quenched': { item: 'optional' },
  'if.action.drinking.still_thirsty': { item: 'optional' },
  'if.action.drinking.magical_effects': { item: 'optional' },
  'if.action.drinking.healing': { item: 'optional' },
  'if.action.drinking.from_container': { liquidType: 'text optional', item: 'optional' },
  'if.action.drinking.empty_now': { liquidType: 'text optional', item: 'noun optional' },
  'if.action.drinking.sipped': { item: 'optional' },
  'if.action.drinking.quaffed': { item: 'optional' },
  'if.action.drinking.gulped': { item: 'optional' },

  // if.action.attacking
  'if.action.attacking.no_target': {},
  'if.action.attacking.not_visible': { target: 'optional' },
  'if.action.attacking.not_reachable': { target: 'optional' },
  'if.action.attacking.self': { target: 'noun optional' },
  'if.action.attacking.attack_ineffective': { target: 'optional' },
  'if.action.attacking.attack_requires_weapon': { target: 'optional' },
  'if.action.attacking.attack_wrong_weapon_type': { target: 'optional' },
  'if.action.attacking.attack_invulnerable': { target: 'optional' },
  'if.action.attacking.already_dead': { target: 'optional' },
  'if.action.attacking.violence_not_the_answer': {},
  'if.action.attacking.combat.cannot_attack': { target: 'optional' },
  'if.action.attacking.combat.already_dead': { target: 'optional' },
  'if.action.attacking.combat.attack.missed': { target: 'optional' },
  'if.action.attacking.combat.attack.hit': { target: 'optional', damage: 'number optional' },
  'if.action.attacking.combat.attack.hit_light': { target: 'optional', damage: 'number optional' },
  'if.action.attacking.combat.attack.hit_heavy': { target: 'optional', damage: 'number optional' },
  'if.action.attacking.combat.attack.knocked_out': { target: 'optional' },
  'if.action.attacking.combat.attack.killed': { target: 'optional' },
  'if.action.attacking.combat.health.healthy': { target: 'optional' },
  'if.action.attacking.combat.health.wounded': { target: 'optional' },
  'if.action.attacking.combat.health.badly_wounded': { target: 'optional' },
  'if.action.attacking.combat.health.near_death': { target: 'optional' },
  'if.action.attacking.combat.health.unconscious': { target: 'optional' },
  'if.action.attacking.combat.health.dead': { target: 'optional' },
  'if.action.attacking.combat.special.blessed_weapon': {},
  'if.action.attacking.combat.player_died': {},
  'if.action.attacking.attacked': { target: 'optional' },
  'if.action.attacking.hit_target': { target: 'optional' },
  'if.action.attacking.hit_with': { target: 'optional', weapon: 'optional' },
  'if.action.attacking.target_broke': { target: 'optional' },
  'if.action.attacking.broke': { target: 'optional' },
  'if.action.attacking.target_destroyed': { target: 'optional' },
  'if.action.attacking.destroyed': { target: 'optional' },
  'if.action.attacking.target_damaged': { target: 'optional', damage: 'number optional' },
  'if.action.attacking.killed_target': { target: 'optional' },
  'if.action.attacking.items_spilled': { target: 'optional' },

  // if.action.waiting
  'if.action.waiting.time_passes': {},

  // if.action.sleeping
  'if.action.sleeping.not_tired': {},

  // if.action.waking
  'if.action.waking.already_awake': {},

  // if.action.scoring
  'if.action.scoring.no_scoring': {},
  'if.action.scoring.score_simple': { score: 'number required', maxScore: 'number optional' },
  'if.action.scoring.score_display': { score: 'number required', maxScore: 'number optional' },
  'if.action.scoring.score_with_rank': { score: 'number required', maxScore: 'number optional', rank: 'text required' },
  'if.action.scoring.perfect_score': { maxScore: 'number optional', score: 'number optional' },
  'if.action.scoring.promotion': { rank: 'text required' },

  // if.action.hunger
  'if.action.hunger.crossed': {},
  'if.action.hunger.starved': {},

  // if.action.help
  'if.action.help.general': {},
  'if.action.help.topic': { topic: 'text optional' },
  'if.action.help.first_time': {},

  // if.action.about
  'if.action.about.success': { title: 'text optional', version: 'text optional', author: 'text optional', description: 'text required' },

  // if.action.version
  'if.action.version.version_full': { storyTitle: 'text optional', storyVersion: 'text optional', engineVersion: 'text optional', buildDate: 'text optional' },
  'if.action.version.version_no_date': { storyTitle: 'text optional', storyVersion: 'text optional', engineVersion: 'text optional' },

  // if.action.saving
  'if.action.saving.invalid_save_name': { saveName: 'text optional' },
  'if.action.saving.save_not_allowed': {},
  'if.action.saving.save_in_progress': {},

  // if.action.restoring
  'if.action.restoring.no_saves': {},
  'if.action.restoring.restore_not_allowed': {},

  // if.action.quitting
  'if.action.quitting.quit_confirm_query': {},
  'if.action.quitting.quit_save_query': {},
  'if.action.quitting.quit_unsaved_query': {},
  'if.action.quitting.quit_confirmed': { finalScore: 'number optional', maxScore: 'number optional', moves: 'number optional' },
  'if.action.quitting.quit_cancelled': {},

  // if.action.restarting
  'if.action.restarting.restart_confirm': {},
  'if.action.restarting.restart_unsaved': {},
  'if.action.restarting.game_restarting': {},

  // if.action.again
  'if.action.again.nothing_to_repeat': {},

  // if.action.hiding
  'if.action.hiding.behind': { target: 'optional' },
  'if.action.hiding.under': { target: 'optional' },
  'if.action.hiding.on': { target: 'optional' },
  'if.action.hiding.inside': { target: 'optional' },
  'if.action.hiding.nothing_to_hide': {},
  'if.action.hiding.cant_hide_there_behind': { target: 'optional' },
  'if.action.hiding.cant_hide_there_under': { target: 'optional' },
  'if.action.hiding.cant_hide_there_on': { target: 'optional' },
  'if.action.hiding.cant_hide_there_inside': { target: 'optional' },
  'if.action.hiding.already_hidden': {},

  // if.action.revealing
  'if.action.revealing.revealed': {},
  'if.action.revealing.not_hidden': {},

  // if.action.jumping
  'if.action.jumping.jumped': {},

  // if.action.remembering
  'if.action.remembering.what': { kinds: 'list required' },
  'if.action.remembering.nothing': {},
  'if.action.remembering.listed': { items: 'list required' },
  'if.action.remembering.none_of_those': {},
  'if.action.remembering.remembered': { target: 'required' },
  'if.action.remembering.no_memory': {},

  // if.action.kissing
  'if.action.kissing.no_target': {},
  'if.action.kissing.kissed_person': { target: 'optional' },
  'if.action.kissing.kissed_thing': { target: 'optional' },

  // if.action.waving
  'if.action.waving.not_held': { target: 'optional' },
  'if.action.waving.waved_hands': {},
  'if.action.waving.waved': { target: 'optional' },

  // if.action.saying_yes
  'if.action.saying_yes.nobody_asked': {},

  // if.action.saying_no
  'if.action.saying_no.nobody_asked': {},

  // if.action.saying_sorry
  'if.action.saying_sorry.nothing_to_apologize_for': {},

  // if.action.looking_under
  'if.action.looking_under.no_target': {},
  'if.action.looking_under.nothing_under': { target: 'optional' },
  'if.action.looking_under.found_under': { target: 'optional', items: 'list required' },

  // if.action.emptying
  'if.action.emptying.no_target': {},
  'if.action.emptying.not_a_container': { target: 'optional' },
  'if.action.emptying.container_closed': { target: 'optional' },
  'if.action.emptying.already_empty': { target: 'optional' },
  'if.action.emptying.into_itself': { target: 'optional', destination: 'noun optional' },
  'if.action.emptying.cant_empty_into': { target: 'optional', destination: 'optional' },
  'if.action.emptying.destination_closed': { destination: 'optional', target: 'noun optional' },
  'if.action.emptying.emptied_here': { target: 'optional', items: 'list required' },
  'if.action.emptying.emptied_into': { target: 'optional', destination: 'optional', items: 'list required' },
  'if.action.emptying.destination_full': { destination: 'optional', item: 'optional' },

  // if.action.burning
  'if.action.burning.no_target': {},
  'if.action.burning.not_flammable': { item: 'optional' },
  'if.action.burning.cant_burn': { item: 'optional' },
  'if.action.burning.no_tool': { item: 'optional' },
  'if.action.burning.needs_tool': { tool: 'required', item: 'optional' },
  'if.action.burning.tool_not_held': { tool: 'optional' },
  'if.action.burning.wrong_tool': { tool: 'optional', item: 'optional' },
  'if.action.burning.burned': { item: 'optional' },

  // if.action.setting
  'if.action.setting.no_target': {},
  'if.action.setting.no_value': { target: 'optional' },
  'if.action.setting.cant_set_that': { target: 'optional' },
  'if.action.setting.not_a_setting': { target: 'optional', values: 'list required' },
  'if.action.setting.set': { target: 'optional', value: 'text optional' },

  // if.action.asking_for
  'if.action.asking_for.no_target': {},
  'if.action.asking_for.no_item': { recipient: 'optional' },
  'if.action.asking_for.not_visible': { recipient: 'optional' },
  'if.action.asking_for.too_far': { recipient: 'optional' },
  'if.action.asking_for.not_actor': { item: 'noun optional', recipient: 'noun optional' },
  'if.action.asking_for.self': { item: 'noun optional', recipient: 'noun optional' },
  'if.action.asking_for.already_have': { item: 'optional', recipient: 'noun optional' },
  'if.action.asking_for.refused': { recipient: 'optional', item: 'optional' },

  // if.action.consulting
  'if.action.consulting.no_target': {},
  'if.action.consulting.no_topic': { source: 'optional' },
  'if.action.consulting.not_consultable': { source: 'optional' },
  'if.action.consulting.nothing_found': { source: 'optional' },

  // if.action.buying
  'if.action.buying.no_target': {},
  'if.action.buying.not_for_sale': { target: 'optional' },
  'if.action.buying.already_have': { target: 'optional', item: 'noun optional' },
  'if.action.buying.cant_afford': { target: 'optional' },
  'if.action.buying.bought': { target: 'optional' },

  // if.action.tying
  'if.action.tying.no_target': {},
  'if.action.tying.no_anchor': { item: 'optional' },
  'if.action.tying.self': { item: 'optional' },
  'if.action.tying.not_to_people': { anchor: 'noun optional', item: 'noun optional' },
  'if.action.tying.tied': { item: 'optional', anchor: 'optional' },

  // if.action.untying
  'if.action.untying.no_target': {},
  'if.action.untying.not_tied': { item: 'optional' },
  'if.action.untying.untied': { item: 'optional' },

  // if.action.lighting
  'if.action.lighting.no_target': {},
  'if.action.lighting.not_light_source': { target: 'optional' },
  'if.action.lighting.already_lit': { target: 'optional' },
  'if.action.lighting.no_fuel': { target: 'optional' },
  'if.action.lighting.no_tool': { item: 'optional' },
  'if.action.lighting.needs_tool': { tool: 'required', item: 'optional', target: 'noun optional' },
  'if.action.lighting.tool_not_held': { tool: 'optional' },
  'if.action.lighting.wrong_tool': { tool: 'optional', item: 'optional' },
  'if.action.lighting.lit': { target: 'optional' },
  'if.action.lighting.lit_in_darkness': { target: 'optional' },

  // if.action.extinguishing
  'if.action.extinguishing.no_target': {},
  'if.action.extinguishing.not_light_source': { target: 'optional' },
  'if.action.extinguishing.not_lit': { target: 'optional' },
  'if.action.extinguishing.extinguished': { target: 'optional' },
  'if.action.extinguishing.extinguished_into_darkness': { target: 'optional' },

  // if.action.steering
  'if.action.steering.not_in_vehicle': {},
  'if.action.steering.vehicle_no_such_command': { vehicle: 'optional' },
  'if.action.steering.cannot_steer': { vehicle: 'optional' },
  'if.action.steering.not_under_way': { vehicle: 'optional' },
  'if.action.steering.naval_how_far': { vehicle: 'noun optional' },
  'if.action.steering.naval_no_wind': { vehicle: 'noun optional' },
  'if.action.steering.naval_cannot_come_about': { vehicle: 'optional' },
  'if.action.steering.sails_at_full': { vehicle: 'noun optional' },
  'if.action.steering.sails_already_furled': { vehicle: 'noun optional' },
  'if.action.steering.steered': { vehicle: 'optional', direction: 'optional' },
  'if.action.steering.hove_to': { vehicle: 'optional' },
  'if.action.steering.turned': { vehicle: 'optional', side: 'text optional', bearing: 'text optional' },
  'if.action.steering.ahead': { vehicle: 'optional', bearing: 'text optional' },
  'if.action.steering.came_about': { vehicle: 'optional', bearing: 'text optional' },
  'if.action.steering.sail_made': { vehicle: 'noun optional' },
  'if.action.steering.sail_shortened': { vehicle: 'noun optional' },
  'if.action.steering.sails_furled': { vehicle: 'noun optional' },

  // if.action.setting_course
  'if.action.setting_course.not_in_vehicle': {},
  'if.action.setting_course.vehicle_no_such_command': { vehicle: 'optional' },
  'if.action.setting_course.no_destination': { vehicle: 'noun optional' },
  'if.action.setting_course.not_a_destination': { vehicle: 'optional', destination: 'text optional' },
  'if.action.setting_course.already_there': { vehicle: 'optional', destination: 'optional' },
  'if.action.setting_course.vehicle_under_way': { vehicle: 'optional' },
  'if.action.setting_course.coordinates_outside_expanse': { destination: 'text optional', vehicle: 'noun optional' },
  'if.action.setting_course.course_set': { destination: 'optional', vehicle: 'noun optional' },
  'if.action.setting_course.course_set_cell': { x: 'text optional', y: 'text optional', vehicle: 'noun optional' },

  // npc.notices_player
  'npc.notices_player': { speaker: 'required' },

  // npc.follows
  'npc.follows': { speaker: 'required' },

  // npc.guard
  'npc.guard.blocks': { speaker: 'required' },

  // character.propagation
  'character.propagation.witnessed.neutral': { speakerName: 'text required', listenerName: 'text required' },
  'character.propagation.witnessed.dramatic': { speakerName: 'text required', listenerName: 'text required' },
  'character.propagation.witnessed.vague': { speakerName: 'text required', listenerName: 'text required' },
  'character.propagation.witnessed.fearful': { speakerName: 'text required', listenerName: 'text required' },
  'character.propagation.witnessed.conspiratorial': { speakerName: 'text required', listenerName: 'text required' },

  // sound.heard
  'sound.heard.default.full': { kind: 'text required' },
  'sound.heard.default.muffled': { kind: 'text required' },
  'sound.heard.default.fragments': { kind: 'text required' },
  'sound.heard.default.presence-only': {},
  'sound.heard.speech.full': { content: 'text required' },
  'sound.heard.speech.muffled': { content: 'text required' },
  'sound.heard.speech.fragments': {},
  'sound.heard.speech.presence-only': {},
  'sound.heard.ambient.full': { kind: 'text required' },
  'sound.heard.ambient.muffled': { kind: 'text required' },
  'sound.heard.ambient.fragments': { kind: 'text required' },
  'sound.heard.ambient.presence-only': {},

  // sound.heard.if.action
  'sound.heard.if.action.taking.full': {},
  'sound.heard.if.action.taking.muffled': {},
  'sound.heard.if.action.taking.fragments': {},
  'sound.heard.if.action.taking.presence-only': {},
  'sound.heard.if.action.dropping.full': {},
  'sound.heard.if.action.dropping.muffled': {},
  'sound.heard.if.action.dropping.fragments': {},
  'sound.heard.if.action.dropping.presence-only': {},
  'sound.heard.if.action.putting.full': {},
  'sound.heard.if.action.putting.muffled': {},
  'sound.heard.if.action.putting.fragments': {},
  'sound.heard.if.action.putting.presence-only': {},
  'sound.heard.if.action.inserting.full': {},
  'sound.heard.if.action.inserting.muffled': {},
  'sound.heard.if.action.inserting.fragments': {},
  'sound.heard.if.action.inserting.presence-only': {},
  'sound.heard.if.action.removing.full': {},
  'sound.heard.if.action.removing.muffled': {},
  'sound.heard.if.action.removing.fragments': {},
  'sound.heard.if.action.removing.presence-only': {},
  'sound.heard.if.action.giving.full': {},
  'sound.heard.if.action.giving.muffled': {},
  'sound.heard.if.action.giving.fragments': {},
  'sound.heard.if.action.giving.presence-only': {},
  'sound.heard.if.action.wearing.full': {},
  'sound.heard.if.action.wearing.muffled': {},
  'sound.heard.if.action.wearing.fragments': {},
  'sound.heard.if.action.wearing.presence-only': {},
  'sound.heard.if.action.taking_off.full': {},
  'sound.heard.if.action.taking_off.muffled': {},
  'sound.heard.if.action.taking_off.fragments': {},
  'sound.heard.if.action.taking_off.presence-only': {},
  'sound.heard.if.action.eating.full': {},
  'sound.heard.if.action.eating.muffled': {},
  'sound.heard.if.action.eating.fragments': {},
  'sound.heard.if.action.eating.presence-only': {},
  'sound.heard.if.action.drinking.full': {},
  'sound.heard.if.action.drinking.muffled': {},
  'sound.heard.if.action.drinking.fragments': {},
  'sound.heard.if.action.drinking.presence-only': {},
  'sound.heard.if.action.tying.full': {},
  'sound.heard.if.action.tying.muffled': {},
  'sound.heard.if.action.tying.fragments': {},
  'sound.heard.if.action.tying.presence-only': {},
  'sound.heard.if.action.untying.full': {},
  'sound.heard.if.action.untying.muffled': {},
  'sound.heard.if.action.untying.fragments': {},
  'sound.heard.if.action.untying.presence-only': {},
  'sound.heard.if.action.lighting.full': {},
  'sound.heard.if.action.lighting.muffled': {},
  'sound.heard.if.action.lighting.fragments': {},
  'sound.heard.if.action.lighting.presence-only': {},
  'sound.heard.if.action.extinguishing.full': {},
  'sound.heard.if.action.extinguishing.muffled': {},
  'sound.heard.if.action.extinguishing.fragments': {},
  'sound.heard.if.action.extinguishing.presence-only': {},
  'sound.heard.if.action.switching_on.full': {},
  'sound.heard.if.action.switching_on.muffled': {},
  'sound.heard.if.action.switching_on.fragments': {},
  'sound.heard.if.action.switching_on.presence-only': {},
  'sound.heard.if.action.switching_off.full': {},
  'sound.heard.if.action.switching_off.muffled': {},
  'sound.heard.if.action.switching_off.fragments': {},
  'sound.heard.if.action.switching_off.presence-only': {},
  'sound.heard.if.action.locking.full': {},
  'sound.heard.if.action.locking.muffled': {},
  'sound.heard.if.action.locking.fragments': {},
  'sound.heard.if.action.locking.presence-only': {},
  'sound.heard.if.action.unlocking.full': {},
  'sound.heard.if.action.unlocking.muffled': {},
  'sound.heard.if.action.unlocking.fragments': {},
  'sound.heard.if.action.unlocking.presence-only': {},
  'sound.heard.if.action.buying.full': {},
  'sound.heard.if.action.buying.muffled': {},
  'sound.heard.if.action.buying.fragments': {},
  'sound.heard.if.action.buying.presence-only': {},
  'sound.heard.if.action.emptying.full': {},
  'sound.heard.if.action.emptying.muffled': {},
  'sound.heard.if.action.emptying.fragments': {},
  'sound.heard.if.action.emptying.presence-only': {},
  'sound.heard.if.action.going.full': {},
  'sound.heard.if.action.going.muffled': {},
  'sound.heard.if.action.going.fragments': {},
  'sound.heard.if.action.going.presence-only': {},
  'sound.heard.if.action.entering.full': {},
  'sound.heard.if.action.entering.muffled': {},
  'sound.heard.if.action.entering.fragments': {},
  'sound.heard.if.action.entering.presence-only': {},
  'sound.heard.if.action.exiting.full': {},
  'sound.heard.if.action.exiting.muffled': {},
  'sound.heard.if.action.exiting.fragments': {},
  'sound.heard.if.action.exiting.presence-only': {},
  'sound.heard.if.action.climbing.full': {},
  'sound.heard.if.action.climbing.muffled': {},
  'sound.heard.if.action.climbing.fragments': {},
  'sound.heard.if.action.climbing.presence-only': {},
  'sound.heard.if.action.opening.full': {},
  'sound.heard.if.action.opening.muffled': {},
  'sound.heard.if.action.opening.fragments': {},
  'sound.heard.if.action.opening.presence-only': {},
  'sound.heard.if.action.closing.full': {},
  'sound.heard.if.action.closing.muffled': {},
  'sound.heard.if.action.closing.fragments': {},
  'sound.heard.if.action.closing.presence-only': {},
  'sound.heard.if.action.pushing.full': {},
  'sound.heard.if.action.pushing.muffled': {},
  'sound.heard.if.action.pushing.fragments': {},
  'sound.heard.if.action.pushing.presence-only': {},
  'sound.heard.if.action.pulling.full': {},
  'sound.heard.if.action.pulling.muffled': {},
  'sound.heard.if.action.pulling.fragments': {},
  'sound.heard.if.action.pulling.presence-only': {},
  'sound.heard.if.action.throwing.full': {},
  'sound.heard.if.action.throwing.muffled': {},
  'sound.heard.if.action.throwing.fragments': {},
  'sound.heard.if.action.throwing.presence-only': {},
  'sound.heard.if.action.attacking.full': {},
  'sound.heard.if.action.attacking.muffled': {},
  'sound.heard.if.action.attacking.fragments': {},
  'sound.heard.if.action.attacking.presence-only': {},
  'sound.heard.if.action.breaking.full': {},
  'sound.heard.if.action.breaking.muffled': {},
  'sound.heard.if.action.breaking.fragments': {},
  'sound.heard.if.action.breaking.presence-only': {},
  'sound.heard.if.action.jumping.full': {},
  'sound.heard.if.action.jumping.muffled': {},
  'sound.heard.if.action.jumping.fragments': {},
  'sound.heard.if.action.jumping.presence-only': {},

  // platform.save_completed
  'platform.save_completed': {},

  // platform.save_failed
  'platform.save_failed': {},

  // platform.restore_completed
  'platform.restore_completed': {},

  // platform.restore_failed
  'platform.restore_failed': {},

  // platform.undo_completed
  'platform.undo_completed': {},

  // platform.undo_failed
  'platform.undo_failed': {},

  // core.save_reconciled
  'core.save_reconciled': {},
};
